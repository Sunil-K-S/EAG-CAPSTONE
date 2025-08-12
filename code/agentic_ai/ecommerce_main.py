# ecommerce_main.py – E-commerce Specialized Agentic AI Integration

import asyncio
import json
import yaml
from pathlib import Path
from dotenv import load_dotenv
from mcp_servers.multiMCP import MultiMCP
from agentLoop.flow import AgentLoop4
from agentLoop.output_analyzer import analyze_results
from utils.utils import log_step, log_error

class EcommerceAgenticAI:
    def __init__(self):
        self.multi_mcp = None
        self.agent_loop = None
        self.initialized = False
        
    async def initialize(self):
        """Initialize the MCP servers and agent loop"""
        try:
            load_dotenv()
            
            # Load MCP server configurations
            config_path = Path("config/mcp_server_config.yaml")
            if not config_path.exists():
                log_error(f"MCP server config not found: {config_path}")
                return False
            
            with open(config_path, "r") as f:
                config = yaml.safe_load(f)
            
            server_configs = config.get("mcp_servers", [])
            
            # Initialize MultiMCP
            self.multi_mcp = MultiMCP(server_configs)
            await self.multi_mcp.initialize()
            
            # Initialize AgentLoop4
            self.agent_loop = AgentLoop4(self.multi_mcp)
            self.initialized = True
            
            log_step("✅ Ecommerce Agentic AI initialized successfully")
            return True
            
        except Exception as e:
            log_error(f"Initialization failed: {e}")
            return False
    
    async def process_ordering_request(self, user_query, context=None):
        """Process e-commerce ordering requests"""
        if not self.initialized:
            await self.initialize()
        
        try:
            # Create e-commerce specific context
            ecommerce_context = {
                "workflow_type": "ordering",
                "user_query": user_query,
                "context": context or {},
                "file_manifest": [],
                "uploaded_files": []
            }
            
            # Enhanced query for ordering
            enhanced_query = f"""
            E-commerce Ordering Request:
            User Query: {user_query}
            
            Please analyze this request and:
            1. Identify the user's intent and requirements
            2. Suggest relevant products based on the query
            3. Provide product recommendations with reasoning
            4. Suggest any clarifying questions if needed
            5. Estimate total cost if possible
            
            Focus on being helpful and conversational.
            """
            
            log_step("🛒 Processing ordering request...")
            execution_context = await self.agent_loop.run(
                enhanced_query, 
                ecommerce_context["file_manifest"], 
                ecommerce_context["uploaded_files"]
            )
            
            # Extract relevant results for UI
            results = self._extract_ordering_results(execution_context)
            return {
                "success": True,
                "results": results,
                "execution_context": execution_context
            }
            
        except Exception as e:
            log_error(f"Ordering request failed: {e}")
            return {
                "success": False,
                "error": str(e)
            }
    
    async def process_return_request(self, user_query, order_info=None, images=None):
        """Process e-commerce return requests"""
        if not self.initialized:
            await self.initialize()
        
        try:
            # Create return-specific context
            return_context = {
                "workflow_type": "return",
                "user_query": user_query,
                "order_info": order_info or {},
                "images": images or [],
                "file_manifest": [],
                "uploaded_files": []
            }
            
            # Enhanced query for returns
            enhanced_query = f"""
            E-commerce Return Request:
            User Query: {user_query}
            Order Information: {json.dumps(order_info) if order_info else 'Not provided'}
            
            Please analyze this return request and:
            1. Determine return eligibility based on order details
            2. Suggest appropriate return options (refund, exchange, etc.)
            3. Provide return policy information
            4. Suggest alternative products if exchange is requested
            5. Estimate return timeline and process
            
            Be helpful and guide the user through the return process.
            """
            
            log_step("🔄 Processing return request...")
            execution_context = await self.agent_loop.run(
                enhanced_query, 
                return_context["file_manifest"], 
                return_context["uploaded_files"]
            )
            
            # Extract relevant results for UI
            results = self._extract_return_results(execution_context)
            return {
                "success": True,
                "results": results,
                "execution_context": execution_context
            }
            
        except Exception as e:
            log_error(f"Return request failed: {e}")
            return {
                "success": False,
                "error": str(e)
            }
    
    def _extract_ordering_results(self, execution_context):
        """Extract relevant results for ordering workflow"""
        try:
            # Get the output chain from the execution context
            output_chain = execution_context.plan_graph.graph.get('output_chain', {})
            
            # Extract key information
            results = {
                "products": [],
                "suggestions": [],
                "clarifications": [],
                "total_estimate": None,
                "agent_logs": []
            }
            
            # Look for product suggestions
            for key, value in output_chain.items():
                if isinstance(value, dict) and 'products' in str(value).lower():
                    results["products"] = value.get('products', [])
                elif isinstance(value, dict) and 'suggestions' in str(value).lower():
                    results["suggestions"] = value.get('suggestions', [])
                elif isinstance(value, dict) and 'clarifications' in str(value).lower():
                    results["clarifications"] = value.get('clarifications', [])
                elif isinstance(value, (int, float)) and 'price' in key.lower():
                    results["total_estimate"] = value
            
            # Extract agent logs for UI display
            if hasattr(execution_context, 'agent_logs'):
                results["agent_logs"] = execution_context.agent_logs
            
            return results
            
        except Exception as e:
            log_error(f"Error extracting ordering results: {e}")
            return {"error": str(e)}
    
    def _extract_return_results(self, execution_context):
        """Extract relevant results for return workflow"""
        try:
            # Get the output chain from the execution context
            output_chain = execution_context.plan_graph.graph.get('output_chain', {})
            
            # Extract key information
            results = {
                "eligibility": "unknown",
                "return_options": [],
                "policy_info": {},
                "alternative_products": [],
                "timeline": "unknown",
                "agent_logs": []
            }
            
            # Look for return-specific information
            for key, value in output_chain.items():
                if isinstance(value, dict):
                    if 'eligibility' in str(value).lower():
                        results["eligibility"] = value.get('eligible', 'unknown')
                    elif 'options' in str(value).lower():
                        results["return_options"] = value.get('options', [])
                    elif 'policy' in str(value).lower():
                        results["policy_info"] = value.get('policy', {})
                    elif 'alternatives' in str(value).lower():
                        results["alternative_products"] = value.get('alternatives', [])
                    elif 'timeline' in str(value).lower():
                        results["timeline"] = value.get('estimated_time', 'unknown')
            
            # Extract agent logs for UI display
            if hasattr(execution_context, 'agent_logs'):
                results["agent_logs"] = execution_context.agent_logs
            
            return results
            
        except Exception as e:
            log_error(f"Error extracting return results: {e}")
            return {"error": str(e)}
    
    async def shutdown(self):
        """Clean shutdown of the system"""
        if self.multi_mcp:
            await self.multi_mcp.shutdown()
        self.initialized = False

# Global instance for the application
ecommerce_ai = EcommerceAgenticAI()

# Main function for direct execution (testing)
async def main():
    """Main function for testing the e-commerce AI system"""
    print("🛒 E-commerce Agentic AI System")
    print("=" * 50)
    
    # Initialize the system
    success = await ecommerce_ai.initialize()
    if not success:
        print("❌ Failed to initialize the system")
        return
    
    try:
        # Test ordering workflow
        print("\n🧪 Testing Ordering Workflow...")
        ordering_result = await ecommerce_ai.process_ordering_request(
            "I need items for a birthday party for a 10-year-old girl"
        )
        print(f"Ordering Result: {json.dumps(ordering_result, indent=2)}")
        
        # Test return workflow
        print("\n🧪 Testing Return Workflow...")
        return_result = await ecommerce_ai.process_return_request(
            "I want to return the blue sneakers I ordered last week",
            {"order_id": "ORD-001", "items": ["Blue Sneakers"], "purchase_date": "2024-01-10"}
        )
        print(f"Return Result: {json.dumps(return_result, indent=2)}")
        
    except Exception as e:
        print(f"❌ Error during testing: {e}")
    
    finally:
        await ecommerce_ai.shutdown()

if __name__ == "__main__":
    asyncio.run(main())
