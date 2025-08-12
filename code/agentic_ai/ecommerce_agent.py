# ecommerce_agent.py – Specialized E-commerce AI Agent

import asyncio
import json
from typing import Dict, List, Any, Optional
from pathlib import Path
from dotenv import load_dotenv

class EcommerceAgent:
    def __init__(self):
        self.inventory_tools = [
            "search_inventory",
            "get_inventory_summary", 
            "get_products_by_category",
            "get_products_by_tags",
            "get_product_details"
        ]
        
    def analyze_user_intent(self, user_query: str) -> Dict[str, Any]:
        """Analyze user query to understand intent and extract key information"""
        query_lower = user_query.lower()
        
        intent_analysis = {
            "primary_intent": "unknown",
            "product_type": [],
            "occasion": [],
            "age_group": [],
            "budget_range": "any",
            "urgency": "normal",
            "quantity": 1,
            "specific_requirements": []
        }
        
        # Detect primary intent
        if any(word in query_lower for word in ["birthday", "party", "celebration"]):
            intent_analysis["primary_intent"] = "party_supplies"
            intent_analysis["occasion"].append("birthday")
            intent_analysis["product_type"].extend(["decorations", "balloons", "accessories"])
        
        elif any(word in query_lower for word in ["gift", "present", "wrapping"]):
            intent_analysis["primary_intent"] = "gift_supplies"
            intent_analysis["product_type"].extend(["wrapping_paper", "ribbons", "gift_bags"])
        
        elif any(word in query_lower for word in ["game", "entertainment", "activity"]):
            intent_analysis["primary_intent"] = "entertainment"
            intent_analysis["product_type"].extend(["games", "activities", "toys"])
        
        # Detect age group
        if any(word in query_lower for word in ["kid", "child", "children", "toddler"]):
            intent_analysis["age_group"].append("kids")
        elif any(word in query_lower for word in ["teen", "adolescent"]):
            intent_analysis["age_group"].append("teens")
        elif any(word in query_lower for word in ["adult", "grown"]):
            intent_analysis["age_group"].append("adults")
        
        # Detect budget indicators
        if any(word in query_lower for word in ["cheap", "budget", "affordable", "inexpensive"]):
            intent_analysis["budget_range"] = "low"
        elif any(word in query_lower for word in ["premium", "luxury", "expensive", "high-end"]):
            intent_analysis["budget_range"] = "high"
        
        # Detect urgency
        if any(word in query_lower for word in ["urgent", "asap", "today", "tomorrow", "rush"]):
            intent_analysis["urgency"] = "high"
        
        # Extract specific requirements
        specific_words = ["blue", "red", "large", "small", "colorful", "themed", "complete", "set"]
        for word in specific_words:
            if word in query_lower:
                intent_analysis["specific_requirements"].append(word)
        
        return intent_analysis
    
    def generate_search_strategies(self, intent_analysis: Dict) -> List[Dict[str, Any]]:
        """Generate multiple search strategies based on intent analysis"""
        strategies = []
        
        # Strategy 1: Direct semantic search
        strategies.append({
            "type": "semantic_search",
            "query": intent_analysis.get("primary_intent", "party supplies"),
            "tool": "search_inventory",
            "priority": "high"
        })
        
        # Strategy 2: Category-based search
        if intent_analysis.get("product_type"):
            for product_type in intent_analysis["product_type"]:
                strategies.append({
                    "type": "category_search",
                    "query": product_type,
                    "tool": "get_products_by_category",
                    "priority": "medium"
                })
        
        # Strategy 3: Tag-based search
        if intent_analysis.get("occasion"):
            for occasion in intent_analysis["occasion"]:
                strategies.append({
                    "type": "tag_search",
                    "query": occasion,
                    "tool": "get_products_by_tags",
                    "priority": "medium"
                })
        
        # Strategy 4: Specific requirements search
        if intent_analysis.get("specific_requirements"):
            for req in intent_analysis["specific_requirements"]:
                strategies.append({
                    "type": "attribute_search",
                    "query": req,
                    "tool": "search_inventory",
                    "priority": "low"
                })
        
        return strategies
    
    def process_search_results(self, results: List[Dict], intent_analysis: Dict) -> Dict[str, Any]:
        """Process and rank search results based on user intent"""
        if not results:
            return {"products": [], "recommendations": [], "clarifications": []}
        
        # Score and rank products
        scored_products = []
        for product in results:
            score = 0
            
            # Base score from search relevance
            score += product.get('similarity_score', 0) * 10
            
            # Intent matching bonus
            if intent_analysis["primary_intent"] in product.get("category", ""):
                score += 5
            
            # Age group matching
            if intent_analysis.get("age_group") and any(age in product.get("age_group", []) for age in intent_analysis["age_group"]):
                score += 3
            
            # Budget matching
            if intent_analysis["budget_range"] == "low" and product.get("price", 0) < 20:
                score += 2
            elif intent_analysis["budget_range"] == "high" and product.get("price", 0) > 50:
                score += 2
            
            # Stock availability bonus
            if product.get("stock", 0) > 10:
                score += 1
            
            scored_product = product.copy()
            scored_product["intent_score"] = score
            scored_products.append(scored_product)
        
        # Sort by intent score
        scored_products.sort(key=lambda x: x["intent_score"], reverse=True)
        
        # Generate recommendations
        recommendations = []
        if scored_products:
            top_product = scored_products[0]
            recommendations.append(f"🎯 Top Recommendation: {top_product['name']} - Perfect for your {intent_analysis['primary_intent']} needs!")
            
            if len(scored_products) > 1:
                recommendations.append(f"💡 Also consider: {scored_products[1]['name']} for variety")
        
        # Generate clarifying questions
        clarifications = []
        if not intent_analysis.get("age_group"):
            clarifications.append("What age group is this for? (kids, teens, adults, or all ages?)")
        
        if intent_analysis["budget_range"] == "any":
            clarifications.append("Do you have a specific budget range in mind?")
        
        if not intent_analysis.get("specific_requirements"):
            clarifications.append("Any specific colors, sizes, or themes you prefer?")
        
        return {
            "products": scored_products[:5],  # Top 5 results
            "recommendations": recommendations,
            "clarifications": clarifications,
            "total_found": len(results)
        }
    
    def generate_response(self, user_query: str, search_results: Dict) -> str:
        """Generate a natural language response to the user"""
        if not search_results["products"]:
            return f"I couldn't find any products matching '{user_query}'. Could you try describing what you need in different words?"
        
        response = f"🎉 Great! I found {search_results['total_found']} products that match your request for '{user_query}'.\n\n"
        
        # Add recommendations
        if search_results["recommendations"]:
            response += "💡 **My Recommendations:**\n"
            for rec in search_results["recommendations"]:
                response += f"   {rec}\n"
            response += "\n"
        
        # Add top products
        response += "🛍️ **Top Products for You:**\n"
        for i, product in enumerate(search_results["products"][:3], 1):
            response += f"{i}. **{product['name']}** - ${product['price']}\n"
            response += f"   📦 Stock: {product['stock']} | ⭐ Rating: {product['rating']}/5\n"
            response += f"   🏷️  {', '.join(product['tags'][:3])}\n"
            response += f"   📝 {product['description'][:80]}...\n\n"
        
        # Add clarifying questions
        if search_results["clarifications"]:
            response += "❓ **To help you better, could you tell me:**\n"
            for question in search_results["clarifications"]:
                response += f"   • {question}\n"
        
        return response
    
    async def process_user_request(self, user_query: str) -> Dict[str, Any]:
        """Main method to process a user request end-to-end"""
        try:
            # Step 1: Analyze user intent
            intent_analysis = self.analyze_user_intent(user_query)
            
            # Step 2: Generate search strategies
            search_strategies = self.generate_search_strategies(intent_analysis)
            
            # Step 3: Simulate MCP tool calls (in real implementation, these would be actual MCP calls)
            search_results = self._simulate_mcp_search(user_query, search_strategies)
            
            # Step 4: Process and rank results
            processed_results = self.process_search_results(search_results, intent_analysis)
            
            # Step 5: Generate response
            user_response = self.generate_response(user_query, processed_results)
            
            return {
                "success": True,
                "user_query": user_query,
                "intent_analysis": intent_analysis,
                "search_strategies": search_strategies,
                "search_results": search_results,
                "processed_results": processed_results,
                "user_response": user_response,
                "agent_logs": [
                    f"🔍 Analyzed user intent: {intent_analysis['primary_intent']}",
                    f"📋 Generated {len(search_strategies)} search strategies",
                    f"🔎 Found {len(search_results)} products",
                    f"⭐ Ranked and processed {len(processed_results['products'])} top products",
                    f"💬 Generated personalized response"
                ]
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "user_query": user_query
            }
    
    def _simulate_mcp_search(self, query: str, strategies: List[Dict]) -> List[Dict]:
        """Simulate MCP tool calls for testing (replace with actual MCP calls)"""
        # This is a simulation - in real implementation, you'd call the actual MCP tools
        from mcp_servers.inventory_mcp_server import InventoryManager
        
        inventory = InventoryManager()
        results = inventory.search_products(query, limit=10)
        
        return results

# Example usage and testing
async def main():
    """Test the e-commerce agent"""
    agent = EcommerceAgent()
    
    # Test queries
    test_queries = [
        "I need items for a birthday party for a 10-year-old girl",
        "Looking for party decorations on a budget",
        "Need gift wrapping supplies for presents",
        "Want some fun games for a family celebration"
    ]
    
    for query in test_queries:
        print(f"\n{'='*60}")
        print(f"🧪 Testing Query: {query}")
        print(f"{'='*60}")
        
        result = await agent.process_user_request(query)
        
        if result["success"]:
            print(f"✅ Intent: {result['intent_analysis']['primary_intent']}")
            print(f"📊 Found {result['processed_results']['total_found']} products")
            print(f"💬 Response Preview: {result['user_response'][:200]}...")
        else:
            print(f"❌ Error: {result['error']}")

if __name__ == "__main__":
    asyncio.run(main())
