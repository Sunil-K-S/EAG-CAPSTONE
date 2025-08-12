#!/usr/bin/env python3
"""
Debug script to test data flow between agents
"""

import asyncio
import json
from agentLoop.flow import AgentLoop4
from agentLoop.contextManager import ExecutionContextManager
from agentLoop.agents import AgentRunner
from mcp_servers.multiMCP import MultiMCP

async def debug_data_flow():
    """Debug the data flow between agents"""
    
    print("🔍 Starting data flow debug...")
    
    # Initialize components with proper server configs
    server_configs = [
        {
            "id": "documents",
            "script": "mcp_server_2.py",
            "cwd": "/Users/sunilkovilasampath/Workspace/gc/TSAI/EAG/Assignments/CAPSTONE/code/agentic_ai/mcp_servers/",
            "transport": "stdio",
            "description": "Load, search and extract within webpages, local PDFs or other documents. Web and document specialist"
        },
        {
            "id": "websearch",
            "script": "mcp_server_3.py",
            "cwd": "/Users/sunilkovilasampath/Workspace/gc/TSAI/EAG/Assignments/CAPSTONE/code/agentic_ai/mcp_servers/",
            "transport": "stdio",
            "description": "Webtools to search internet for queries and fetch content for a specific web page"
        },
        {
            "id": "inventory",
            "script": "inventory_mcp_server.py",
            "cwd": "/Users/sunilkovilasampath/Workspace/gc/TSAI/EAG/Assignments/CAPSTONE/code/agentic_ai/mcp_servers/",
            "transport": "stdio",
            "description": "Inventory management with semantic search, product categorization, and stock management"
        }
    ]
    
    multi_mcp = MultiMCP(server_configs)
    await multi_mcp.initialize()
    
    agent_runner = AgentRunner(multi_mcp)
    agent_loop = AgentLoop4(multi_mcp)
    
    # Create a simple execution context
    plan_graph = {
        'original_query': 'Find laptops under $1000',
        'session_id': 'debug_session',
        'file_manifest': [],
        'output_chain': {},
        'nodes': {
            'T001': {'agent': 'PlannerAgent', 'status': 'pending', 'description': 'Plan the search'},
            'T002': {'agent': 'DistillerAgent', 'status': 'pending', 'description': 'Refine requirements'},
            'T003': {'agent': 'ThinkerAgent', 'status': 'pending', 'description': 'Analyze request'},
            'T004': {'agent': 'RetrieverAgent', 'status': 'pending', 'description': 'Search for laptops'},
            'T005': {'agent': 'CoderAgent', 'status': 'pending', 'description': 'Structure data'}
        },
        'edges': [
            ('T001', 'T002'),
            ('T002', 'T003'),
            ('T003', 'T004'),
            ('T004', 'T005')
        ]
    }
    
    context = ExecutionContextManager(plan_graph, debug_mode=True)
    
    print("🔍 Testing individual agent execution...")
    
    # Test RetrieverAgent directly
    print("\n🔍 Testing RetrieverAgent...")
    retriever_input = {
        "step_id": "T004",
        "agent_prompt": "Search for laptops under $1000",
        "reads": [],
        "writes": [],
        "inputs": {},
        "original_query": "Find laptops under $1000",
        "session_context": {
            "session_id": "debug_session",
            "file_manifest": []
        }
    }
    
    retriever_result = await agent_runner.run_agent('RetrieverAgent', retriever_input)
    print(f"🔍 RetrieverAgent result: {json.dumps(retriever_result, indent=2)}")
    
    # Test CoderAgent with mock data
    print("\n🔍 Testing CoderAgent with mock data...")
    mock_retriever_output = {
        "products": [
            {
                "name": "Dell Inspiron 15",
                "price": 899.99,
                "description": "15.6 inch laptop with Intel i5",
                "category": "Laptop"
            },
            {
                "name": "HP Pavilion 14",
                "price": 799.99,
                "description": "14 inch laptop with AMD Ryzen 5",
                "category": "Laptop"
            }
        ]
    }
    
    coder_input = {
        "step_id": "T005",
        "agent_prompt": "Structure the laptop data for UI consumption",
        "reads": ["T004"],
        "writes": [],
        "inputs": {"T004": mock_retriever_output},
        "original_query": "Find laptops under $1000",
        "session_context": {
            "session_id": "debug_session",
            "file_manifest": []
        }
    }
    
    coder_result = await agent_runner.run_agent('CoderAgent', coder_input)
    print(f"🔍 CoderAgent result: {json.dumps(coder_result, indent=2)}")
    
    # Cleanup
    await multi_mcp.shutdown()
    
    print("\n🔍 Debug complete!")

if __name__ == "__main__":
    asyncio.run(debug_data_flow())
