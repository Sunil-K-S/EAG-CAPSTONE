# api_server.py – FastAPI Server for E-commerce Agentic AI

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import asyncio
import json
import uvicorn
from pathlib import Path
from datetime import datetime, timezone
import sys

# Add the current directory to Python path for imports
sys.path.append(str(Path(__file__).parent))

# Import the main agentic AI system components
from mcp_servers.multiMCP import MultiMCP
from agentLoop.flow import AgentLoop4
from agentLoop.output_analyzer import analyze_results
from utils.utils import log_step, log_error
import yaml

# Database setup
from db import engine, redis_client, S3_BUCKET, S3_REGION
from models import Base

# Initialize FastAPI app
app = FastAPI(
    title="E-commerce Agentic AI API",
    description="API for AI-powered e-commerce ordering and returns",
    version="1.0.0"
)

# Configure CORS for React UI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Inventory enrichment helpers ------------------------------------------------------------
async def _parse_mcp_json_result(tool_result) -> Optional[dict]:
    try:
        content = getattr(tool_result, "content", None)
        if isinstance(content, list) and content:
            text = getattr(content[0], "text", "")
            if text:
                return json.loads(text)
        # Fallback: tool_result may already be a dict-like
        if isinstance(tool_result, dict):
            return tool_result
    except Exception as e:
        log_error(f"Failed to parse MCP tool result: {e}")
    return None

def _derive_inventory_tags(original_query: str) -> List[str]:
    q = (original_query or "").lower()
    tags: List[str] = []
    # Minimal heuristic; prompts will drive richer extraction
    if any(k in q for k in ["birthday", "bday", "party"]):
        tags.extend(["birthday", "party", "decorations", "balloons", "tableware", "favors", "gift", "cake", "kids"])
    if any(k in q for k in ["kids", "children"]):
        tags.append("kids")
    if any(k in q for k in ["wedding"]):
        tags.extend(["wedding", "decorations", "tableware"])
    # Deduplicate
    return sorted(list(dict.fromkeys(tags)))

def _merge_inventory_products(base_products: List[dict], inv_products: List[dict]) -> List[dict]:
    existing_keys = set()
    merged: List[dict] = []
    # Index existing by id or name
    for p in base_products or []:
        key = p.get("id") or p.get("name", "").lower()
        existing_keys.add(key)
        merged.append(p)
    for p in inv_products or []:
        item = dict(p)
        item.setdefault("source", "inventory")
        stock = item.get("stock")
        if stock is not None:
            item["availability"] = "In Stock" if stock > 0 else "Out of Stock"
        key = item.get("id") or item.get("name", "").lower()
        if key and key not in existing_keys:
            existing_keys.add(key)
            merged.append(item)
    return merged

async def enrich_results_with_inventory(original_query: str, results: Dict[str, Any]) -> Dict[str, Any]:
    global multi_mcp
    if not multi_mcp:
        return results
    try:
        tags = _derive_inventory_tags(original_query)
        inv_products: List[dict] = []

        # 1) Direct semantic search with the user's query
        try:
            r1 = await multi_mcp.call_tool("search_inventory", {"query": original_query, "limit": 12})
            parsed1 = await _parse_mcp_json_result(r1)
            if parsed1 and isinstance(parsed1.get("results"), list):
                inv_products.extend(parsed1["results"])
        except Exception as e:
            log_error(f"Inventory search failed: {e}")

        # 2) Tag-based retrieval if we derived tags
        if tags:
            try:
                r2 = await multi_mcp.call_tool("get_products_by_tags", {"tags": ",".join(tags)})
                parsed2 = await _parse_mcp_json_result(r2)
                if parsed2 and isinstance(parsed2.get("products"), list):
                    inv_products.extend(parsed2["products"])
            except Exception as e:
                log_error(f"Inventory tag search failed: {e}")

        if inv_products:
            # Merge with preference for existing products, add inventory as additional options
            results["products"] = _merge_inventory_products(results.get("products", []), inv_products)

            # Simple bundle suggestions for occasions
            if tags:
                bundle = []
                tag_to_hint = {
                    "balloons": "Add balloons to enhance party decor",
                    "tableware": "Consider disposable tableware sets for convenience",
                    "favors": "Add party favor bags for guests",
                    "invitations": "Don’t forget invitations if you’re hosting",
                    "photo": "Photo booth props make the event memorable"
                }
                for t, hint in tag_to_hint.items():
                    if t in tags:
                        bundle.append(hint)
                if bundle:
                    results.setdefault("suggestions", [])
                    results["suggestions"] = list(dict.fromkeys(results["suggestions"] + bundle))

        return results
    except Exception as e:
        log_error(f"Inventory enrichment error: {e}")
        return results

# Pydantic models for request/response
class OrderingRequest(BaseModel):
    user_query: str
    context: Optional[Dict[str, Any]] = None

class ReturnRequest(BaseModel):
    user_query: str
    order_info: Optional[Dict[str, Any]] = None
    images: Optional[List[str]] = None

class AIResponse(BaseModel):
    success: bool
    results: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    execution_context: Optional[Dict[str, Any]] = None

# Global instances for the agentic AI system
multi_mcp = None
agent_loop = None
initialized = False

def load_server_configs():
    """Load MCP server configurations from YAML file"""
    config_path = Path("config/mcp_server_config.yaml")
    if not config_path.exists():
        log_error(f"MCP server config not found: {config_path}")
        return []
    
    with open(config_path, "r") as f:
        config = yaml.safe_load(f)
    
    return config.get("mcp_servers", [])

async def initialize_ai_system():
    """Initialize the main agentic AI system"""
    global multi_mcp, agent_loop, initialized
    
    try:
        log_step("📥 Loading MCP Servers...")
        server_configs = load_server_configs()
        multi_mcp = MultiMCP(server_configs)
        await multi_mcp.initialize()
        
        # Initialize AgentLoop4
        agent_loop = AgentLoop4(multi_mcp)
        initialized = True
        
        log_step("✅ Main agentic AI system initialized successfully")
        return True
        
    except Exception as e:
        log_error(f"Failed to initialize AI system: {e}")
        return False

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "E-commerce Agentic AI API"}

# Initialize AI system on startup
@app.on_event("startup")
async def startup_event():
    """Initialize the AI system when the server starts"""
    print("🚀 Starting E-commerce Agentic AI API Server...")
    try:
        # Create DB tables if they don't exist
        try:
            Base.metadata.create_all(bind=engine)
            print("✅ Database tables ensured (created if missing)")
        except Exception as e:
            print(f"⚠️ Failed to initialize database tables: {e}")

        # Test Redis connectivity (non-fatal)
        try:
            redis_client.ping()
            print("✅ Redis connected")
        except Exception as e:
            print(f"⚠️ Redis not available: {e}")

        # Note S3 config presence (non-fatal)
        if S3_BUCKET:
            print(f"🪣 S3 bucket configured: {S3_BUCKET} ({S3_REGION})")

        success = await initialize_ai_system()
        if success:
            print("✅ Main agentic AI system initialized successfully")
        else:
            print("❌ Failed to initialize main agentic AI system")
    except Exception as e:
        print(f"❌ Error during startup: {e}")

# Shutdown cleanup
@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup when the server shuts down"""
    print("🔄 Shutting down AI system...")
    if multi_mcp:
        await multi_mcp.shutdown()
    global initialized
    initialized = False

def extract_ecommerce_results(execution_context):
    """Extract relevant results from the agentic AI execution context"""
    try:
        # Get the output chain from the execution context
        output_chain = execution_context.plan_graph.graph.get('output_chain', {})
        
        # Extract key information based on workflow type
        results = {
            "products": [],
            "suggestions": [],
            "clarifications": [],
            "total_estimate": None,
            "agent_logs": [],
            "workflow_type": "unknown",
            "intent": "unknown"
        }
        
        # Try to determine workflow type from the query or outputs
        original_query = execution_context.plan_graph.graph.get('original_query', '').lower()
        
        if any(word in original_query for word in ['return', 'refund', 'exchange']):
            results["workflow_type"] = "return"
            results["intent"] = "return_processing"
        elif any(word in original_query for word in ['order', 'buy', 'purchase', 'cart', 'need', 'find', 'search']):
            results["workflow_type"] = "ordering"
            results["intent"] = "product_search"
        else:
            results["workflow_type"] = "general"
            results["intent"] = "general_query"
        
        # 🔍 DEBUG: Print the entire output chain to see what we're working with
        print(f"🔍 DEBUG: Output chain keys: {list(output_chain.keys())}")
        print(f"🔍 DEBUG: Output chain content: {output_chain}")
        
        # Look for structured data from the CoderAgent (usually the last step)
        # The CoderAgent now returns structured JSON with products, suggestions, etc.
        for step_id, step_output in output_chain.items():
            print(f"🔍 DEBUG: Processing step '{step_id}' with output type: {type(step_output)}")

            if not isinstance(step_output, dict):
                continue

            print(f"🔍 DEBUG: Step '{step_id}' is dict with keys: {list(step_output.keys())}")

            # Some agents (CoderAgent) wrap data under 'output'
            # Build candidate views over which to search fields
            candidates = [step_output]
            nested_output = step_output.get('output')
            if isinstance(nested_output, dict):
                candidates.insert(0, nested_output)  # Prefer nested 'output' first
            nested_result = step_output.get('result')
            if isinstance(nested_result, dict):
                candidates.append(nested_result)
            nested_data = step_output.get('data')
            if isinstance(nested_data, dict):
                candidates.append(nested_data)

            # Scan candidates for expected fields
            for view in candidates:
                if 'products' in view and isinstance(view['products'], list):
                    print(f"🔍 DEBUG: Found products in '{step_id}': {len(view['products'])} items")
                    results['products'] = view['products']
                if 'suggestions' in view and isinstance(view['suggestions'], list):
                    print(f"🔍 DEBUG: Found suggestions in '{step_id}': {len(view['suggestions'])} items")
                    results['suggestions'] = view['suggestions']
                if 'clarifications' in view and isinstance(view['clarifications'], list):
                    print(f"🔍 DEBUG: Found clarifications in '{step_id}': {len(view['clarifications'])} items")
                    results['clarifications'] = view['clarifications']
                if 'total_estimate' in view and view['total_estimate'] is not None:
                    print(f"🔍 DEBUG: Found total_estimate in '{step_id}': {view['total_estimate']}")
                    results['total_estimate'] = view['total_estimate']
                if 'ai_analysis' in view and isinstance(view['ai_analysis'], dict):
                    if 'intent' in view['ai_analysis']:
                        results['intent'] = view['ai_analysis']['intent']

                # Return-specific information
                if results['workflow_type'] == 'return':
                    if 'eligibility' in view:
                        results['eligibility'] = view.get('eligibility', 'unknown')
                    if 'return_options' in view:
                        results['return_options'] = view.get('return_options', [])
                    # Accept both 'return_policy' and 'policy_info' keys from agents
                    if 'return_policy' in view or 'policy_info' in view:
                        results['return_policy'] = view.get('return_policy') or view.get('policy_info') or {}
                    # Optional fields commonly produced by agents for returns
                    if 'timeline' in view:
                        results['timeline'] = view.get('timeline')
                    if 'alternative_products' in view:
                        results['alternative_products'] = view.get('alternative_products', [])
        
        # Extract agent logs (build from plan graph nodes)
        try:
            logs = []
            nodes = getattr(execution_context.plan_graph, 'nodes', {})
            # NetworkX DiGraph: nodes is an iterable of node ids; execution_context stores attributes in nodes[id]
            for node_id in execution_context.plan_graph.nodes:
                if node_id == "ROOT":
                    continue
                node = execution_context.plan_graph.nodes[node_id]
                agent_name = node.get('agent', 'Agent')
                status = node.get('status', 'pending')
                desc = node.get('description') or node.get('agent_prompt') or f"Executing {agent_name}"
                start_time = node.get('start_time')
                end_time = node.get('end_time')
                error = node.get('error')
                # Start log
                if start_time:
                    logs.append({
                        "id": f"{node_id}:start",
                        "timestamp": start_time,
                        "agent": agent_name,
                        "message": f"{node_id} started: {desc}",
                        "status": "processing",
                        "node_id": node_id,
                        "time": start_time
                    })
                # Completion/Failure log
                if status in ("completed", "failed"):
                    final_msg = f"{node_id} completed" if status == "completed" else f"{node_id} failed: {error or 'error'}"
                    logs.append({
                        "id": f"{node_id}:end",
                        "timestamp": end_time or start_time,
                        "agent": agent_name,
                        "message": final_msg,
                        "status": "completed" if status == "completed" else "error",
                        "node_id": node_id,
                        "time": end_time or start_time
                    })
            # Fallback: if no logs captured, derive from output_chain keys
            if not logs:
                chain_keys = list(output_chain.keys())
                if chain_keys:
                    logs.append({
                        "id": "ROOT:start",
                        "timestamp": execution_context.plan_graph.graph.get('created_at'),
                        "agent": "AI System",
                        "message": "Workflow started",
                        "status": "processing",
                        "node_id": "ROOT",
                        "time": execution_context.plan_graph.graph.get('created_at')
                    })
                    for k in chain_keys:
                        logs.append({
                            "id": f"{k}:end",
                            "timestamp": execution_context.plan_graph.nodes.get(k, {}).get('end_time'),
                            "agent": execution_context.plan_graph.nodes.get(k, {}).get('agent', 'Agent'),
                            "message": f"{k} completed",
                            "status": "completed",
                            "node_id": k,
                            "time": execution_context.plan_graph.nodes.get(k, {}).get('end_time')
                        })
            results["agent_logs"] = logs
        except Exception as e:
            log_error(f"Failed to build agent logs: {e}")
        
        # If no products found, try to extract from other sources
        if not results["products"]:
            print("🔍 DEBUG: No products found in structured data, looking for fallback sources...")
            # Look for any data that might contain product information
            for step_id, step_output in output_chain.items():
                if isinstance(step_output, dict):
                    # Check if this looks like product data
                    if any(term in str(step_output).lower() for term in ['product', 'item', 'goods', 'name', 'price']):
                        print(f"🔍 DEBUG: Found potential product data in '{step_id}'")
                        # Try to extract product-like structures
                        if isinstance(step_output, dict) and 'name' in step_output and 'price' in step_output:
                            # Single product
                            results["products"].append(step_output)
                        elif isinstance(step_output, list):
                            # List of products
                            for item in step_output:
                                if isinstance(item, dict) and 'name' in item and 'price' in item:
                                    results["products"].append(item)
        
        # Ensure we have at least some basic structure
        if not results["products"]:
            results["products"] = []
        if not results["suggestions"]:
            results["suggestions"] = []
        if not results["clarifications"]:
            results["clarifications"] = []
        
        print(f"🔍 DEBUG: Final results: {results}")
        return results
        
    except Exception as e:
        log_error(f"Error extracting e-commerce results: {e}")
        return {"error": str(e)}

# Ordering workflow endpoint
@app.post("/api/ordering", response_model=AIResponse)
async def process_ordering(request: OrderingRequest):
    """Process e-commerce ordering requests using the main agentic AI system"""
    global initialized, agent_loop
    
    if not initialized:
        raise HTTPException(status_code=503, detail="AI system not initialized")
    
    try:
        print(f"🛒 Processing ordering request: {request.user_query}")
        
        # Create e-commerce specific context
        file_manifest = []
        uploaded_files = []
        
        # Enhanced query for ordering - let the PlannerAgent detect the intent
        enhanced_query = f"""
        E-commerce Request: {request.user_query}
        
        Context: {json.dumps(request.context) if request.context else 'None'}
        
        Please analyze this request and provide appropriate assistance.
        """
        
        log_step("🔄 Processing with main agentic AI system...")
        
        # Use the main agentic AI system
        execution_context = await agent_loop.run(
            enhanced_query, 
            file_manifest, 
            uploaded_files
        )
        
        # Extract relevant results
        results = extract_ecommerce_results(execution_context)
        # Optional inventory enrichment (inventory-first UX)
        results = await enrich_results_with_inventory(request.user_query, results)
        
        return AIResponse(
            success=True,
            results=results,
            execution_context={
                "workflow_type": results.get("workflow_type"),
                "intent": results.get("intent"),
                "agent_execution": "completed"
            }
        )
            
    except Exception as e:
        print(f"❌ Error processing ordering request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Return workflow endpoint
@app.post("/api/returns", response_model=AIResponse)
async def process_return(request: ReturnRequest):
    """Process e-commerce return requests using the main agentic AI system"""
    global initialized, agent_loop
    
    if not initialized:
        raise HTTPException(status_code=503, detail="AI system not initialized")
    
    try:
        print(f"🔄 Processing return request: {request.user_query}")
        
        # Create return-specific context
        file_manifest = []
        uploaded_files = []
        
        # Add order info as context
        context_info = {}
        if request.order_info:
            context_info["order_info"] = request.order_info
        if request.images:
            context_info["images"] = request.images
        
        # Enhanced query for returns - let the PlannerAgent detect the intent
        enhanced_query = f"""
        E-commerce Return Request: {request.user_query}
        
        Order Information: {json.dumps(request.order_info) if request.order_info else 'Not provided'}
        Images: {len(request.images) if request.images else 0} image(s) provided
        
        Please analyze this return request and provide appropriate assistance.
        """
        
        log_step("🔄 Processing with main agentic AI system...")
        
        # Use the main agentic AI system
        execution_context = await agent_loop.run(
            enhanced_query, 
            file_manifest, 
            uploaded_files
        )
        
        # Extract relevant results
        results = extract_ecommerce_results(execution_context)

        # Optional inventory enrichment (not primary for returns, but harmless if present)
        results = await enrich_results_with_inventory(request.user_query, results)

        # Fallback: If agents didn't provide return-specific fields, derive basic eligibility
        try:
            if results.get("workflow_type") == "return":
                has_eligibility = "eligibility" in results
                has_options = "return_options" in results
                order = request.order_info or {}
                order_date_str = order.get("date") or order.get("order_date")
                return_window_days = 30
                eligible = None
                reason = None

                if order_date_str:
                    try:
                        # Accept YYYY-MM-DD or ISO timestamps
                        if len(order_date_str) == 10:
                            order_dt = datetime.strptime(order_date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
                        else:
                            order_dt = datetime.fromisoformat(order_date_str)
                            if order_dt.tzinfo is None:
                                order_dt = order_dt.replace(tzinfo=timezone.utc)
                        days_since = (datetime.now(timezone.utc) - order_dt).days
                        eligible = days_since <= return_window_days
                        reason = "Within return window" if eligible else "Return window expired"
                        days_left = max(0, return_window_days - max(0, days_since))
                    except Exception:
                        eligible = None
                        reason = None
                        days_left = 0
                else:
                    days_left = 0

                if not has_eligibility and eligible is not None:
                    results["eligibility"] = "eligible" if eligible else "ineligible"
                    results.setdefault("return_policy", {
                        "return_window": f"{return_window_days} days from delivery",
                        "condition_requirements": "Must be unworn and unwashed",
                        "return_shipping": "Free return shipping provided for defects"
                    })
                    results["timeline"] = "3-5 business days for processing"
                    results.setdefault("alternative_products", [])
                    results["eligibility_details"] = {
                        "eligible": eligible,
                        "reason": reason or "",
                        "daysLeft": days_left,
                        "returnWindow": results.get("return_policy", {}).get("return_window", "30 days")
                    }

                if not has_options:
                    results["return_options"] = [
                        {
                            "type": "refund",
                            "description": "Full refund to original payment method",
                            "timeline": "5-7 business days",
                            "requirements": "Item must be in original condition"
                        },
                        {
                            "type": "exchange",
                            "description": "Exchange for different size or color",
                            "timeline": "3-5 business days",
                            "requirements": "Item must be unworn with tags attached"
                        }
                    ]
        except Exception as e:
            log_error(f"Fallback return derivation error: {e}")
        
        return AIResponse(
            success=True,
            results=results,
            execution_context={
                "workflow_type": results.get("workflow_type"),
                "intent": results.get("intent"),
                "agent_execution": "completed"
            }
        )
            
    except Exception as e:
        print(f"❌ Error processing return request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Get AI system status
@app.get("/api/status")
async def get_status():
    """Get the current status of the AI system"""
    return {
        "initialized": initialized,
        "status": "ready" if initialized else "initializing",
        "system": "main_agentic_ai"
    }

# Test endpoint for development
@app.get("/api/test")
async def test_endpoint():
    """Test endpoint for development and debugging"""
    return {
        "message": "E-commerce Agentic AI API is running!",
        "system": "Main Agentic AI (main.py)",
        "endpoints": [
            "/api/ordering - Process ordering requests",
            "/api/returns - Process return requests", 
            "/api/status - Get system status",
            "/health - Health check"
        ]
    }

# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Internal server error",
            "details": str(exc)
        }
    )

# Main function to run the server
if __name__ == "__main__":
    print("🛒 Starting E-commerce Agentic AI API Server...")
    print("�� Using Main Agentic AI System (main.py)")
    print("📱 React UI can connect to: http://localhost:8000")
    print("🔗 API Documentation: http://localhost:8000/docs")
    
    uvicorn.run(
        "api_server:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Enable auto-reload for development
        log_level="info"
    )
