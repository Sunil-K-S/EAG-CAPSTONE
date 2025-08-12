# inventory_mcp_server.py – Inventory Management MCP Server with Faiss
import json
import os
from pathlib import Path
from typing import Dict, List, Any, Optional
from mcp.server.fastmcp import FastMCP, Context
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer
import re

class InventoryManager:
    def __init__(self, inventory_file: str = "inventory_data.json"):
        self.inventory_file = Path(inventory_file)
        self.products = []
        self.embedding_model = None
        self.product_vectors = None
        self.index = None
        self.load_inventory()
        self.build_search_index()
    
    def load_inventory(self):
        """Load inventory from JSON file or create default inventory"""
        if self.inventory_file.exists():
            try:
                with open(self.inventory_file, 'r') as f:
                    self.products = json.load(f)
                print(f"✅ Loaded {len(self.products)} products from inventory")
            except Exception as e:
                print(f"⚠️ Error loading inventory: {e}")
                self.products = self._get_default_inventory()
        else:
            print("📝 Creating default inventory...")
            self.products = self._get_default_inventory()
            self.save_inventory()
    
    def save_inventory(self):
        """Save inventory to JSON file"""
        try:
            with open(self.inventory_file, 'w') as f:
                json.dump(self.products, f, indent=2)
            print(f"💾 Saved {len(self.products)} products to inventory")
        except Exception as e:
            print(f"❌ Error saving inventory: {e}")
    
    def _get_default_inventory(self) -> List[Dict]:
        """Create default inventory with diverse products"""
        return [
            {
                "id": "prod_001",
                "name": "Birthday Party Decorations Set",
                "category": "Party Supplies",
                "tags": ["birthday", "party", "celebration", "decorations"],
                "description": "Complete birthday party decoration kit with balloons, banners, and tableware",
                "price": 29.99,
                "stock": 50,
                "age_group": "all",
                "occasion": "birthday",
                "attributes": {
                    "color": "multicolor",
                    "material": "plastic/paper",
                    "pieces": 45
                }
            },
            {
                "id": "prod_002",
                "name": "Kids Birthday Cake Kit",
                "category": "Baking",
                "tags": ["birthday", "cake", "baking", "kids"],
                "description": "Easy-to-use birthday cake baking kit with mix, frosting, and decorations",
                "price": 19.99,
                "stock": 30,
                "age_group": "kids",
                "occasion": "birthday",
                "attributes": {
                    "servings": 12,
                    "difficulty": "easy",
                    "allergen_free": False
                }
            },
            {
                "id": "prod_003",
                "name": "Birthday Gift Wrapping Paper",
                "category": "Gift Supplies",
                "tags": ["birthday", "gift", "wrapping", "paper"],
                "description": "Colorful birthday-themed gift wrapping paper with ribbons and bows",
                "price": 8.99,
                "stock": 100,
                "age_group": "all",
                "occasion": "birthday",
                "attributes": {
                    "size": "20x30 inches",
                    "sheets": 10,
                    "pattern": "birthday balloons"
                }
            },
            {
                "id": "prod_004",
                "name": "Party Favor Bags",
                "category": "Party Supplies",
                "tags": ["birthday", "party", "favors", "goodie bags"],
                "description": "Adorable party favor bags for birthday celebrations with small toys and treats",
                "price": 15.99,
                "stock": 75,
                "age_group": "kids",
                "occasion": "birthday",
                "attributes": {
                    "quantity": 12,
                    "age_range": "3-10",
                    "contents": "toys, stickers, candy"
                }
            },
            {
                "id": "prod_005",
                "name": "Birthday Photo Booth Props",
                "category": "Entertainment",
                "tags": ["birthday", "photo", "props", "entertainment"],
                "description": "Fun photo booth props and accessories for birthday party entertainment",
                "price": 24.99,
                "stock": 25,
                "age_group": "all",
                "occasion": "birthday",
                "attributes": {
                    "pieces": 20,
                    "themes": ["birthday", "celebration"],
                    "material": "cardboard"
                }
            },
            {
                "id": "prod_006",
                "name": "Birthday Party Invitations",
                "category": "Stationery",
                "tags": ["birthday", "invitations", "party", "stationery"],
                "description": "Beautiful birthday party invitation cards with RSVP information",
                "price": 12.99,
                "stock": 200,
                "age_group": "all",
                "occasion": "birthday",
                "attributes": {
                    "quantity": 25,
                    "design": "customizable",
                    "envelopes": "included"
                }
            },
            {
                "id": "prod_007",
                "name": "Birthday Party Games Set",
                "category": "Entertainment",
                "tags": ["birthday", "games", "party", "activities"],
                "description": "Collection of fun birthday party games and activities for all ages",
                "price": 34.99,
                "stock": 40,
                "age_group": "all",
                "occasion": "birthday",
                "attributes": {
                    "games": 8,
                    "players": "4-20",
                    "duration": "2-3 hours"
                }
            },
            {
                "id": "prod_008",
                "name": "Birthday Party Tableware Set",
                "category": "Kitchen & Dining",
                "tags": ["birthday", "tableware", "party", "dining"],
                "description": "Complete birthday party tableware set with plates, cups, and utensils",
                "price": 18.99,
                "stock": 60,
                "age_group": "all",
                "occasion": "birthday",
                "attributes": {
                    "pieces": 24,
                    "material": "disposable",
                    "theme": "birthday celebration"
                }
            }
        ]
    
    def build_search_index(self):
        """Build Faiss index for semantic search using sentence transformers"""
        try:
            # Initialize sentence transformer model for embeddings
            print("🔧 Building Faiss search index...")
            self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
            
            # Create product text representations for embedding
            product_texts = []
            for product in self.products:
                text = f"{product['name']} {product['category']} {' '.join(product['tags'])} {product['description']}"
                if 'attributes' in product:
                    for key, value in product['attributes'].items():
                        text += f" {key} {value}"
                product_texts.append(text)
            
            # Generate embeddings
            embeddings = self.embedding_model.encode(product_texts, convert_to_tensor=False)
            self.product_vectors = embeddings.astype('float32')
            
            # Create Faiss index
            dimension = self.product_vectors.shape[1]
            self.index = faiss.IndexFlatIP(dimension)  # Inner product for cosine similarity
            self.index.add(self.product_vectors)
            
            print(f"✅ Faiss index built with {len(self.products)} products, {dimension} dimensions")
            
        except Exception as e:
            print(f"❌ Error building Faiss index: {e}")
            print("⚠️ Falling back to simple text search")
            self.index = None
    
    def search_products(self, query: str, limit: int = 10) -> List[Dict]:
        """Search products using Faiss semantic search"""
        if not self.index or not self.embedding_model:
            return self._simple_search(query, limit)
        
        try:
            # Generate query embedding
            query_embedding = self.embedding_model.encode([query], convert_to_tensor=False)
            query_vector = query_embedding.astype('float32')
            
            # Search using Faiss
            scores, indices = self.index.search(query_vector, min(limit, len(self.products)))
            
            # Return ranked results
            results = []
            for score, idx in zip(scores[0], indices[0]):
                if idx < len(self.products):
                    product = self.products[idx].copy()
                    product['search_score'] = float(score)
                    results.append(product)
            
            print(f"🔍 Faiss search found {len(results)} products for query: '{query}'")
            return results
            
        except Exception as e:
            print(f"⚠️ Faiss search failed: {e}, falling back to simple search")
            return self._simple_search(query, limit)
    
    def _simple_search(self, query: str, limit: int = 10) -> List[Dict]:
        """Fallback simple text search"""
        query_lower = query.lower()
        results = []
        
        for product in self.products:
            score = 0
            text = f"{product['name']} {product['category']} {' '.join(product['tags'])} {product['description']}".lower()
            
            # Simple scoring based on text matches
            if query_lower in text:
                score += 10
            for word in query_lower.split():
                if word in text:
                    score += 2
            
            if score > 0:
                product_copy = product.copy()
                product_copy['search_score'] = score
                results.append(product_copy)
        
        # Sort by score and limit results
        results.sort(key=lambda x: x['search_score'], reverse=True)
        return results[:limit]
    
    def get_products_by_category(self, category: str) -> List[Dict]:
        """Get products by category"""
        category_lower = category.lower()
        return [p for p in self.products if category_lower in p['category'].lower()]
    
    def get_products_by_tags(self, tags: List[str]) -> List[Dict]:
        """Get products by tags"""
        tag_set = set(tag.lower() for tag in tags)
        return [p for p in self.products if any(tag in p['tags'] for tag in tag_set)]
    
    def get_inventory_summary(self) -> Dict:
        """Get inventory summary statistics"""
        categories = {}
        total_value = 0
        
        for product in self.products:
            cat = product['category']
            categories[cat] = categories.get(cat, 0) + 1
            total_value += product['price'] * product['stock']
        
        return {
            "total_products": len(self.products),
            "total_stock": sum(p['stock'] for p in self.products),
            "total_value": round(total_value, 2),
            "categories": categories,
            "low_stock_items": [p for p in self.products if p['stock'] < 10]
        }
    
    def add_product(self, product_data: Dict) -> bool:
        """Add a new product to inventory"""
        try:
            # Generate unique ID
            product_data['id'] = f"prod_{len(self.products) + 1:03d}"
            self.products.append(product_data)
            self.save_inventory()
            
            # Rebuild search index
            self.build_search_index()
            
            print(f"✅ Added product: {product_data['name']}")
            return True
        except Exception as e:
            print(f"❌ Error adding product: {e}")
            return False
    
    def update_stock(self, product_id: str, new_stock: int) -> bool:
        """Update product stock"""
        for product in self.products:
            if product['id'] == product_id:
                old_stock = product['stock']
                product['stock'] = new_stock
                self.save_inventory()
                print(f"✅ Updated stock for {product['name']}: {old_stock} → {new_stock}")
                return True
        print(f"❌ Product not found: {product_id}")
        return False
    
    def get_product_details(self, product_id: str) -> str:
        """Get detailed product information"""
        for product in self.products:
            if product['id'] == product_id:
                return json.dumps(product, indent=2)
        return "Product not found"

# Initialize FastMCP server
mcp = FastMCP("inventory-management")
inventory_manager = InventoryManager()

@mcp.tool()
def search_inventory(query: str, limit: int = 10) -> str:
    """Search inventory for products using semantic search with Faiss"""
    try:
        results = inventory_manager.search_products(query, limit)
        return json.dumps({
            "query": query,
            "results": results,
            "total_found": len(results)
        }, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@mcp.tool()
def get_inventory_summary() -> str:
    """Get inventory summary and statistics"""
    try:
        summary = inventory_manager.get_inventory_summary()
        return json.dumps(summary, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@mcp.tool()
def get_products_by_category(category: str) -> str:
    """Get products filtered by category"""
    try:
        products = inventory_manager.get_products_by_category(category)
        return json.dumps({
            "category": category,
            "products": products,
            "count": len(products)
        }, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@mcp.tool()
def get_products_by_tags(tags: str) -> str:
    """Get products filtered by tags (comma-separated)"""
    try:
        tag_list = [tag.strip() for tag in tags.split(',')]
        products = inventory_manager.get_products_by_tags(tag_list)
        return json.dumps({
            "tags": tag_list,
            "products": products,
            "count": len(products)
        }, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@mcp.tool()
def add_product_to_inventory(product_data: str) -> str:
    """Add a new product to inventory (JSON string)"""
    try:
        data = json.loads(product_data)
        success = inventory_manager.add_product(data)
        return json.dumps({
            "success": success,
            "message": "Product added successfully" if success else "Failed to add product"
        }, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@mcp.tool()
def update_product_stock(product_id: str, new_stock: int) -> str:
    """Update product stock quantity"""
    try:
        success = inventory_manager.update_stock(product_id, new_stock)
        return json.dumps({
            "success": success,
            "message": "Stock updated successfully" if success else "Failed to update stock"
        }, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

@mcp.tool()
def get_product_details(product_id: str) -> str:
    """Get detailed information about a specific product"""
    try:
        details = inventory_manager.get_product_details(product_id)
        return details
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

if __name__ == "__main__":
    print("🚀 Starting Inventory MCP Server with Faiss...")
    print("📊 Inventory loaded and Faiss index built")
    print("🔧 MCP tools available:")
    print("   - search_inventory")
    print("   - get_inventory_summary")
    print("   - get_products_by_category")
    print("   - get_products_by_tags")
    print("   - add_product_to_inventory")
    print("   - update_product_stock")
    print("   - get_product_details")
    
    # Start the MCP server
    mcp.run()
