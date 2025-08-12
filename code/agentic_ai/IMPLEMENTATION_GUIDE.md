# 🎯 E-commerce Inventory System Implementation Guide

## 🏗️ **Architecture Overview**

### **System Components**

1. **Inventory MCP Server** (`inventory_mcp_server.py`)
   - Manages product catalog with semantic search
   - Provides MCP tools for AI agents to access inventory
   - Handles product CRUD operations and stock management

2. **E-commerce AI Agent** (`ecommerce_agent.py`)
   - Analyzes user intent from natural language queries
   - Generates search strategies based on intent
   - Processes and ranks search results
   - Generates personalized responses

3. **FastAPI Server** (`api_server.py`)
   - REST API endpoints for React UI
   - Integrates with the AI system
   - Handles CORS and request/response formatting

4. **React UI** (`@smart-ecommerce-ui/`)
   - User interface for interacting with the system
   - Displays AI recommendations and product results
   - Handles user input and displays responses

## 🔧 **How It Works**

### **1. User Query Processing Flow**

```
User Input → Intent Analysis → Search Strategy Generation → MCP Tool Calls → Result Processing → Response Generation
```

**Step-by-step breakdown:**

1. **User Input**: "I need items for a birthday party for a 10-year-old girl"
2. **Intent Analysis**: 
   - Primary Intent: `party_supplies`
   - Product Types: `["decorations", "balloons", "accessories"]`
   - Age Group: `["kids"]`
   - Occasion: `["birthday"]`
3. **Search Strategies**:
   - Semantic search for "party supplies"
   - Category search for "decorations", "balloons", "accessories"
   - Tag search for "birthday"
4. **MCP Tool Calls**: Uses `search_inventory`, `get_products_by_category`, `get_products_by_tags`
5. **Result Processing**: Ranks products by relevance, intent matching, and availability
6. **Response Generation**: Personalized recommendations with clarifying questions

### **2. Semantic Search Implementation**

The system uses **TF-IDF vectorization** for semantic search:

```python
# Build TF-IDF vectors from product text
searchable_text = f"{name} {category} {subcategory} {' '.join(tags)} {description}"
vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
product_vectors = vectorizer.fit_transform(searchable_texts)

# Calculate similarity between query and products
query_vector = vectorizer.transform([query.lower()])
similarities = cosine_similarity(query_vector, product_vectors)
```

**Benefits:**
- Understands context, not just keywords
- "birthday party" finds balloons, decorations, games
- Handles synonyms and related concepts

### **3. Intent Analysis Engine**

The AI agent analyzes queries using **pattern matching** and **context extraction**:

```python
def analyze_user_intent(self, user_query: str) -> Dict[str, Any]:
    intent_analysis = {
        "primary_intent": "unknown",
        "product_type": [],
        "occasion": [],
        "age_group": [],
        "budget_range": "any",
        "urgency": "normal"
    }
    
    # Detect patterns in the query
    if "birthday" in query_lower:
        intent_analysis["primary_intent"] = "party_supplies"
        intent_analysis["occasion"].append("birthday")
```

## 🚀 **Implementation Steps**

### **Step 1: Install Dependencies**

```bash
cd Assignments/CAPSTONE/code/agentic_ai
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### **Step 2: Test the Inventory System**

```bash
python test_inventory.py
```

This will test:
- ✅ Inventory Manager functionality
- ✅ E-commerce Agent intent analysis
- ✅ Full workflow processing

### **Step 3: Start the MCP Server**

```bash
python mcp_servers/inventory_mcp_server.py
```

The MCP server provides these tools:
- `search_inventory` - Semantic product search
- `get_inventory_summary` - Inventory statistics
- `get_products_by_category` - Category-based search
- `get_products_by_tags` - Tag-based search
- `add_product_to_inventory` - Add new products
- `update_product_stock` - Update stock levels
- `get_product_details` - Detailed product information

### **Step 4: Test with Main AI System**

```bash
python main.py
```

Example interaction:
```
🔸  Agentic Query Assistant  🔸
Files first, then your question.
Type 'exit' or 'quit' to leave.
──────────────────────────────────────────────────────

📁 File Input (optional):
Enter file paths (one per line), or press Enter to skip:
Example: /path/to/file.csv
Press Enter twice when done.

📄 File path: 

📝 Your Question: I need items for a birthday party for a 10-year-old girl
```

### **Step 5: Start the API Server**

```bash
python api_server.py
```

The API server will be available at:
- **API**: http://localhost:8000
- **Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## 🎯 **Key Features**

### **1. Intelligent Product Matching**

- **Semantic Understanding**: "birthday party" → balloons, decorations, games
- **Context Awareness**: Age-appropriate suggestions
- **Budget Sensitivity**: Price range recommendations
- **Stock Intelligence**: Availability-based ranking

### **2. Multi-Strategy Search**

- **Semantic Search**: Natural language understanding
- **Category Search**: Structured product browsing
- **Tag Search**: Specific attribute matching
- **Attribute Search**: Color, size, material preferences

### **3. Personalized Recommendations**

- **Intent Scoring**: Products ranked by relevance to user needs
- **Context Matching**: Age group, occasion, budget alignment
- **Stock Optimization**: Prioritizes available items
- **Clarifying Questions**: AI asks follow-up questions for better results

## 🔄 **Data Flow**

### **1. Product Data Structure**

```json
{
  "id": "prod_001",
  "name": "Birthday Balloon Set - 24 Count",
  "price": 15.99,
  "category": "party_supplies",
  "subcategory": "balloons",
  "tags": ["birthday", "celebration", "decorations", "party", "balloons"],
  "stock": 50,
  "rating": 4.5,
  "description": "Colorful latex balloons perfect for birthday celebrations...",
  "attributes": {
    "colors": ["red", "blue", "yellow", "pink", "purple", "orange"],
    "quantity": 24,
    "material": "latex",
    "size": "12 inch"
  },
  "related_categories": ["party_decorations", "celebration_supplies"],
  "seasonal": ["all_year"],
  "age_group": ["kids", "adults", "family"]
}
```

### **2. Search Result Processing**

```python
def process_search_results(self, results: List[Dict], intent_analysis: Dict):
    scored_products = []
    for product in results:
        score = 0
        
        # Base relevance score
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
        
        scored_product = product.copy()
        scored_product["intent_score"] = score
        scored_products.append(scored_product)
    
    # Sort by intent score
    scored_products.sort(key=lambda x: x["intent_score"], reverse=True)
    return scored_products[:5]  # Top 5 results
```

## 🧪 **Testing and Validation**

### **1. Unit Tests**

Run individual component tests:
```bash
# Test inventory manager
python -c "from mcp_servers.inventory_mcp_server import InventoryManager; print('✅ InventoryManager works')"

# Test e-commerce agent
python -c "from ecommerce_agent import EcommerceAgent; print('✅ EcommerceAgent works')"
```

### **2. Integration Tests**

Test the full workflow:
```bash
python test_inventory.py
```

### **3. Manual Testing**

Test with real queries:
```bash
python main.py
# Then ask: "I need items for a birthday party for a 10-year-old girl"
```

## 🚀 **Next Steps & Enhancements**

### **Immediate Improvements**

1. **Add More Products**: Expand the inventory with more categories
2. **Enhanced Intent Analysis**: Use ML models for better intent recognition
3. **User Preferences**: Store and use user preferences for better recommendations

### **Future Enhancements**

1. **Vector Embeddings**: Replace TF-IDF with more sophisticated embeddings
2. **Machine Learning**: Train models on user behavior for better recommendations
3. **Real-time Inventory**: Connect to actual inventory management systems
4. **Multi-language Support**: Handle queries in different languages
5. **Voice Input**: Speech-to-text integration for hands-free shopping

## 🔧 **Troubleshooting**

### **Common Issues**

1. **Import Errors**: Ensure all dependencies are installed
2. **MCP Server Not Found**: Check the `mcp_server_config.yaml` configuration
3. **Search Not Working**: Verify the inventory data is loaded correctly
4. **API Connection Issues**: Check CORS settings and port availability

### **Debug Commands**

```bash
# Check Python path
python -c "import sys; print(sys.path)"

# Test inventory loading
python -c "from mcp_servers.inventory_mcp_server import InventoryManager; im = InventoryManager(); print(f'Loaded {len(im.products)} products')"

# Test MCP tools
python mcp_servers/inventory_mcp_server.py
```

## 📚 **Additional Resources**

- **MCP Protocol**: [Model Context Protocol](https://modelcontextprotocol.io/)
- **FastAPI**: [FastAPI Documentation](https://fastapi.tiangolo.com/)
- **Scikit-learn**: [Machine Learning in Python](https://scikit-learn.org/)
- **React**: [React Documentation](https://react.dev/)

---

**🎯 This system demonstrates how to build an intelligent, AI-powered inventory management system that understands natural language queries and provides personalized product recommendations. The modular architecture makes it easy to extend and enhance for production use.**
