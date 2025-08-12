# E-commerce Agentic AI Integration Guide

## 🏗️ System Architecture

The e-commerce system now uses the **main agentic AI system** (`main.py`) instead of a separate `ecommerce_main.py`. The API server (`api_server.py`) directly integrates with the core agentic AI components:

```
React UI (smart-ecommerce-ui/) 
    ↓ HTTP requests
FastAPI Server (api_server.py)
    ↓ Direct integration
Main Agentic AI System (main.py + flow.py)
    ↓ Agent orchestration
PlannerAgent → DistillerAgent → ThinkerAgent → RetrieverAgent → CoderAgent
```

## 🔄 How It Works

### 1. **API Server Integration**
- `api_server.py` imports and initializes the main agentic AI components:
  - `MultiMCP` for MCP server management
  - `AgentLoop4` for agent orchestration
  - `ExecutionContextManager` for execution context

### 2. **Intent Detection & Planning**
- **PlannerAgent** analyzes user queries using keyword patterns
- **Detects e-commerce intents**: `product_discovery`, `order_processing`, `return_processing`, `inventory_inquiry`, `general_support`
- **Creates execution plans** with appropriate agents and data flow

### 3. **Agent Execution Flow**
- **DistillerAgent**: Extracts intent, parameters, and requirements
- **ThinkerAgent**: Generates strategies and analysis
- **RetrieverAgent**: Uses MCP tools for data gathering
- **CoderAgent**: Generates final output and recommendations

## 🛒 E-commerce Workflow Examples

### **Product Search & Discovery**
```
User Query: "I need items for my daughter's 5th birthday party"

PlannerAgent detects: product_discovery intent
Creates plan:
T001: DistillerAgent → Extract intent, occasion, age group, budget
T002: ThinkerAgent → Generate search strategies
T003: RetrieverAgent → Execute inventory search
T004: ThinkerAgent → Analyze and rank results
T005: CoderAgent → Generate recommendations
```

### **Return Processing**
```
User Query: "I want to return the blue sneakers I ordered last week"

PlannerAgent detects: return_processing intent
Creates plan:
T001: DistillerAgent → Analyze return request, extract details
T002: RetrieverAgent → Validate eligibility, check policy
T003: ThinkerAgent → Generate return options
T004: CoderAgent → Process return, generate summary
```

## 🚀 Starting the System

### 1. **Set Environment Variables**
```bash
cd EAG/Assignments/CAPSTONE/code/agentic_ai/
# Create .env file with:
GEMINI_API_KEY=your_actual_api_key_here
```

### 2. **Start Backend Services**
```bash
cd EAG/Assignments/CAPSTONE/code/agentic_ai/
./quick_start.sh
```

This starts:
- MCP server (inventory management)
- Main AI system (main.py)
- FastAPI server (api_server.py)

### 3. **Start React UI**
```bash
cd EAG/Assignments/CAPSTONE/code/smart-ecommerce-ui/
npm start
```

## 🔧 Key Components

### **API Server (`api_server.py`)**
- **Direct Integration**: Uses main agentic AI system components
- **Intent Detection**: Analyzes queries for e-commerce patterns
- **Result Extraction**: Parses agent outputs for UI consumption

### **PlannerAgent (`prompts/planner_prompt.txt`)**
- **Intent Detection**: Recognizes 5 e-commerce intent patterns
- **Planning Strategies**: Creates appropriate execution plans for each intent
- **Agent Orchestration**: Assigns right agents in right order

### **Agent Loop (`flow.py`)**
- **Execution Management**: Runs the planned agent sequence
- **Data Flow**: Passes outputs between agents
- **Context Management**: Maintains execution state

## 📊 API Endpoints

### **POST /api/ordering**
- **Purpose**: Process product search and ordering requests
- **Flow**: Query → PlannerAgent → Agent Execution → Results
- **Example**: "I need birthday party decorations for kids"

### **POST /api/returns**
- **Purpose**: Process return and exchange requests
- **Flow**: Query → PlannerAgent → Agent Execution → Results
- **Example**: "Return the blue sneakers I ordered last week"

### **GET /api/status**
- **Purpose**: Check system status and initialization
- **Response**: System status, initialization state

## 🧠 Agent Capabilities

### **DistillerAgent**
- Intent extraction from natural language
- Parameter identification (occasion, budget, age group, etc.)
- Query complexity assessment

### **ThinkerAgent**
- Search strategy generation
- Result analysis and ranking
- Decision-making and recommendations

### **RetrieverAgent**
- MCP tool usage (search_inventory, get_products_by_category)
- Data gathering from external sources
- Tool execution and result collection

### **CoderAgent**
- Final output generation
- Code execution when needed
- Response formatting and recommendations

## 🔍 Debugging & Testing

### **Check System Status**
```bash
curl http://localhost:8000/api/status
```

### **Test Ordering Flow**
```bash
curl -X POST http://localhost:8000/api/ordering \
  -H "Content-Type: application/json" \
  -d '{"user_query": "I need items for a birthday party"}'
```

### **Test Return Flow**
```bash
curl -X POST http://localhost:8000/api/returns \
  -H "Content-Type: application/json" \
  -d '{"user_query": "Return the blue sneakers"}'
```

## 📝 Key Benefits

1. **Unified System**: Single agentic AI system handles all workflows
2. **Intent-Driven**: PlannerAgent automatically detects and routes e-commerce requests
3. **Scalable**: Easy to add new e-commerce intents and workflows
4. **Maintainable**: Uses existing, proven agentic AI architecture
5. **Flexible**: Agents can handle complex, multi-step e-commerce processes

## 🚨 Important Notes

- **API Key Required**: Must have valid `GEMINI_API_KEY` in `.env` file
- **MCP Servers**: Inventory system requires MCP servers to be running
- **Agent State**: All agents are stateless; context passed explicitly
- **Error Handling**: System includes fallbacks and error recovery

## 🔮 Future Enhancements

- **Voice Input**: Integration with speech-to-text for hands-free operation
- **Multi-language**: Support for multiple languages in queries
- **Advanced Analytics**: Customer behavior analysis and recommendations
- **Integration**: Connect with real e-commerce platforms (Amazon, Flipkart, etc.)
