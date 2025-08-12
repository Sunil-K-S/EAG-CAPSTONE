#!/usr/bin/env python3
# test_inventory.py – Test the Faiss-based inventory system

import asyncio
import sys
import json
from pathlib import Path

sys.path.append(str(Path(__file__).parent))

def test_inventory_manager():
    """Test the InventoryManager directly"""
    print("🧪 Testing InventoryManager...")
    
    try:
        from mcp_servers.inventory_mcp_server import InventoryManager
        
        # Test initialization
        manager = InventoryManager()
        print("✅ InventoryManager initialized successfully")
        
        # Test inventory loading
        assert len(manager.products) > 0, "No products loaded"
        print(f"✅ Loaded {len(manager.products)} products")
        
        # Test search functionality
        results = manager.search_products("birthday party", limit=5)
        assert len(results) > 0, "Search returned no results"
        print(f"✅ Search found {len(results)} products for 'birthday party'")
        
        # Test category filtering
        party_supplies = manager.get_products_by_category("Party Supplies")
        assert len(party_supplies) > 0, "Category filtering failed"
        print(f"✅ Found {len(party_supplies)} products in 'Party Supplies' category")
        
        # Test tag filtering
        birthday_items = manager.get_products_by_tags(["birthday"])
        assert len(birthday_items) > 0, "Tag filtering failed"
        print(f"✅ Found {len(birthday_items)} products with 'birthday' tag")
        
        # Test inventory summary
        summary = manager.get_inventory_summary()
        assert 'total_products' in summary, "Summary missing total_products"
        print(f"✅ Inventory summary: {summary['total_products']} products, ${summary['total_value']} value")
        
        print("✅ All InventoryManager tests passed!")
        return True
        
    except Exception as e:
        print(f"❌ InventoryManager test failed: {e}")
        return False

def test_ecommerce_agent():
    """Test the EcommerceAgent"""
    print("🧪 Testing EcommerceAgent...")
    
    try:
        from ecommerce_agent import EcommerceAgent
        
        agent = EcommerceAgent()
        print("✅ EcommerceAgent initialized successfully")
        
        # Test intent analysis
        intent = agent.analyze_user_intent("I need items for a birthday party")
        assert 'primary_intent' in intent, "Intent analysis missing primary_intent"
        assert intent['primary_intent'] == 'purchase', "Primary intent should be purchase"
        assert 'birthday' in intent.get('occasion', '').lower(), "Should detect birthday occasion"
        print(f"✅ Intent analysis: {intent['primary_intent']} for {intent.get('occasion', 'unknown')}")
        
        # Test search strategy generation
        strategies = agent.generate_search_strategies(intent)
        assert len(strategies) > 0, "No search strategies generated"
        print(f"✅ Generated {len(strategies)} search strategies")
        
        print("✅ All EcommerceAgent tests passed!")
        return True
        
    except Exception as e:
        print(f"❌ EcommerceAgent test failed: {e}")
        return False

async def test_full_workflow():
    """Test the full workflow end-to-end"""
    print("🧪 Testing Full Workflow...")
    
    try:
        from ecommerce_agent import EcommerceAgent
        
        agent = EcommerceAgent()
        
        # Test complete user request processing
        user_query = "I need decorations for my daughter's 5th birthday party"
        result = await agent.process_user_request(user_query)
        
        assert 'intent_analysis' in result, "Missing intent analysis in result"
        assert 'search_strategies' in result, "Missing search strategies in result"
        assert 'search_results' in result, "Missing search results in result"
        assert 'response' in result, "Missing response in result"
        
        print(f"✅ Full workflow completed successfully")
        print(f"   Intent: {result['intent_analysis']['primary_intent']}")
        print(f"   Strategies: {len(result['search_strategies'])}")
        print(f"   Results: {len(result['search_results'])} products")
        print(f"   Response length: {len(result['response'])} characters")
        
        return True
        
    except Exception as e:
        print(f"❌ Full workflow test failed: {e}")
        return False

def test_faiss_integration():
    """Test Faiss vector search specifically"""
    print("🧪 Testing Faiss Integration...")
    
    try:
        from mcp_servers.inventory_mcp_server import InventoryManager
        
        manager = InventoryManager()
        
        # Verify Faiss index was built
        assert manager.index is not None, "Faiss index not built"
        assert manager.embedding_model is not None, "Sentence transformer model not loaded"
        print("✅ Faiss index and embedding model loaded successfully")
        
        # Test semantic search with Faiss
        query = "celebration decorations"
        results = manager.search_products(query, limit=3)
        
        assert len(results) > 0, "Faiss search returned no results"
        assert 'search_score' in results[0], "Results missing search scores"
        
        print(f"✅ Faiss semantic search found {len(results)} products")
        print(f"   Top result: {results[0]['name']} (Score: {results[0]['search_score']:.3f})")
        
        return True
        
    except Exception as e:
        print(f"❌ Faiss integration test failed: {e}")
        return False

def main():
    print("🚀 Starting Faiss-Based Inventory System Tests")
    print("=" * 60)
    
    test1_passed = test_inventory_manager()
    test2_passed = test_ecommerce_agent()
    test3_passed = asyncio.run(test_full_workflow())
    test4_passed = test_faiss_integration()
    
    print("\n" + "=" * 60)
    print("📊 Test Results Summary")
    print("=" * 60)
    print(f"✅ InventoryManager: {'PASSED' if test1_passed else 'FAILED'}")
    print(f"✅ EcommerceAgent: {'PASSED' if test2_passed else 'FAILED'}")
    print(f"✅ Full Workflow: {'PASSED' if test3_passed else 'FAILED'}")
    print(f"✅ Faiss Integration: {'PASSED' if test4_passed else 'FAILED'}")
    
    all_passed = test1_passed and test2_passed and test3_passed and test4_passed
    
    if all_passed:
        print("\n🎉 All tests passed! The Faiss-based inventory system is working correctly.")
        print("\n🚀 Next steps:")
        print("  1. Install dependencies: pip install -r requirements.txt")
        print("  2. Start the MCP server: python mcp_servers/inventory_mcp_server.py")
        print("  3. Test with the main AI system: python main.py")
        print("  4. Start the API server: python api_server.py")
        print("\n🔍 Key Features:")
        print("   • Faiss vector database for fast semantic search")
        print("   • Sentence transformers for high-quality embeddings")
        print("   • Semantic understanding of product queries")
        print("   • Fallback to simple text search if needed")
    else:
        print("\n❌ Some tests failed. Please check the errors above.")
    
    return all_passed

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
