## Implementation Details – Agentic AI for E‑commerce Orders and Returns

### Purpose
This document captures the full set of implementation details and decisions to date across prompts, backend, frontend, inventory tools, logging, and infrastructure (PostgreSQL, Redis, S3). It is the single source of truth for how the system works end‑to‑end.

---

### High‑Level Architecture
- **Multi‑agent system**: PlannerAgent, DistillerAgent, ThinkerAgent, RetrieverAgent, CoderAgent, QAAgent, ClarificationAgent, SchedulerAgent
- **Backend**: FastAPI (`api_server.py`) orchestrating agents via `AgentLoop4` and `MultiMCP`
- **Inventory tools**: MCP server with FAISS for semantic inventory search
- **Frontend**: React app (`smart-ecommerce-ui`) with Ordering and Returns flows
- **Data store**: PostgreSQL (primary OLTP) via SQLAlchemy, local dev fallback to SQLite
- **Cache**: Redis for transient state and future hot paths
- **Object storage**: S3 for media if/when needed

---

### Prompts and Agent Roles
- `prompts/coder_prompt.txt`
  - Role: “Data Structuring for UI Consumption” only (no UI or code generation)
  - Output: strict JSON containing `products`, `suggestions`, `clarifications`, `total_estimate`, `ai_analysis`, `bundle_suggestions`
  - Normalization: `stock` → `availability`, `source` tagging (inventory vs web)

- `prompts/planner_prompt.txt`
  - Aligns end step to CoderAgent’s data structuring
  - Enforces e‑commerce flows and “Inventory‑First” for product discovery
  - Return management flow includes order verification → eligibility → options → data structuring

- `prompts/retriever_prompt.txt`
  - Adds inventory tools: `search_inventory`, `get_products_by_tags`, `get_products_by_category`
  - Prioritizes inventory ahead of web search for e‑commerce queries

---

### Backend (FastAPI) – Key Files and Functions
- `api_server.py`
  - Startup
    - Initializes MCP servers and `AgentLoop4`
    - Creates DB tables via SQLAlchemy
    - Pings Redis (non‑fatal) and logs S3 configuration (non‑fatal)
  - Endpoints
    - `POST /api/ordering`: runs agent loop and returns structured results
    - `POST /api/returns`: return flow; extracts eligibility/options and enriches if needed
    - `GET /api/status`, `GET /health`, `GET /api/test`
  - `extract_ecommerce_results(execution_context)`
    - Extracts CoderAgent’s structured JSON from `output_chain` (`output`/`result`/`data` views)
    - Populates `products`, `suggestions`, `clarifications`, `total_estimate`, `ai_analysis`
    - Builds `agent_logs` from plan graph nodes; normalizes to `{id, timestamp, agent, message, status}`
  - Inventory enrichment
    - Derives tags from query, calls `search_inventory` and `get_products_by_tags`
    - Merges inventory products; sets `source: inventory`, normalizes `availability`
    - Adds basic bundle suggestions for occasion‑related tags
  - Return flow enrichments
    - Accepts both `return_policy` and `policy_info`
    - For missing return fields, derives fallback eligibility from `order_info.date` (30‑day window) and populates `return_options`, `timeline`, `alternative_products`, and `eligibility_details`

---

### Inventory MCP Server
- `mcp_servers/inventory_mcp_server.py`
  - Tools: `search_inventory`, `get_products_by_category`, `get_products_by_tags`, `add_product_to_inventory`, `update_product_stock`, `get_product_details`
  - Backed by FAISS for semantic search
  - Product model fields include `id`, `name`, `category`, `tags`, `description`, `price`, `stock`, `age_group`, `occasion`, `attributes`

---

### Frontend (React) – Relevant Components
- `src/components/OrderingFlow.jsx`
  - Calls `/api/ordering`, displays AI suggestions
  - Ingests backend `agent_logs` and adds them to global state
  - Ensures at least one initial log if backend returns none
  - Fix: clear agent logs only once on mount

- `src/components/ReturnFlow.jsx`
  - Calls `/api/returns` with selected order info
  - Maps backend eligibility fields to `ReturnEligibilityPanel`
  - Ingests backend `agent_logs` with preserved `id` and `timestamp`

- `src/components/AgentConversationPanel.jsx`
  - Renders `agentLogs` with status icons and timestamps

- `src/context/AppContext.jsx`
  - Global state; `addAgentLog` now preserves backend `id` and `timestamp` when provided

---

### Agent Activity Logs – Timestamps and Normalization
- Backend normalizes logs to:
  ```json
  { "id": "<node_id>:<start|end>", "timestamp": "ISO-8601", "agent": "…", "message": "…", "status": "processing|completed|error" }
  ```
- Frontend’s reducer no longer overwrites `timestamp` and `id`, ensuring accurate times appear

---

### Return Flow – Eligibility and Options
- If agents supply return data, we pass it through unchanged (accepting `return_policy` or `policy_info`)
- If not, backend derives basic eligibility (30‑day window) and standard `return_options`
- Frontend displays eligibility, days left, and policy summary

---

### Data Store, Cache, Object Storage
- `db.py`
  - `DATABASE_URL` env; PostgreSQL recommended (e.g. `postgresql+psycopg://…`), SQLite fallback for dev
  - SQLAlchemy `engine`, `SessionLocal`, `Base`
  - Redis client via `REDIS_URL` env
  - S3 configuration via `S3_BUCKET` and `S3_REGION` envs

- `models.py`
  - ORM models:
    - `User(id, email, name, created_at, orders)`
    - `Order(id, user_id, status, total, created_at, items)`
    - `OrderItem(id, order_id, product_id, name, category, price, quantity, metadata)`
    - `ReturnRequest(id, order_id, item_id, reason, status, created_at, updated_at, eligibility, details)`
  - Tables are created automatically on API startup

---

### Dependencies
- `requirements.txt` includes (added):
  - `sqlalchemy`, `psycopg[binary,pool]` (PostgreSQL)
  - `redis` (cache)
  - `boto3` (S3)

---

### Environment Variables
- Core
  - `DATABASE_URL` – Postgres URL (prod), or omit for local SQLite
  - `REDIS_URL` – e.g. `redis://localhost:6379/0`
  - `S3_BUCKET` – bucket name (optional)
  - `S3_REGION` – AWS region (optional)
  - AWS credentials via standard envs when using S3
- Existing
  - Model provider keys (OpenAI/Anthropic/Gemini) as already configured

---

### End‑to‑End Data Flow (Ordering)
1. UI → `/api/ordering` with `user_query`
2. Planner builds DAG; agents execute in sequence (Distiller → Thinker → Retriever → Coder)
3. Coder outputs strict JSON; backend extracts and enriches with inventory
4. Backend returns `results` including `products`, `suggestions`, `clarifications`, `total_estimate`, `ai_analysis`, `agent_logs`
5. UI displays products and renders agent activity timeline

### End‑to‑End Data Flow (Returns)
1. UI → `/api/returns` with `user_query`, `order_info`, optional `images`
2. Planner executes return flow; Coder structures results
3. Backend passes through or derives eligibility/options and returns `agent_logs`
4. UI shows eligibility, policies, and logs

---

### Testing and Troubleshooting
- If AI suggestions are empty: check backend `extract_ecommerce_results` debug logs for `output_chain` content
- If agent activity shows zero logs: ensure UI reducer preserves `id`/`timestamp` and that backend returns normalized logs
- If timestamps seem identical: events occur within the same second; enable millisecond display in UI if needed
- If Redis/S3 are not configured: startup will warn but continue; features remain functional

---

### Roadmap / Next Steps
- Add Alembic migrations and fill out ORM for `Product`, `Inventory`, `Payment`, `Shipment`, `Address`, `AgentLog`
- Persist agent logs and audit events
- Add caching for inventory hot queries in Redis
- Add observability (metrics/traces) and standardized error codes
- Optional: dedicated search service (OpenSearch or PostgreSQL `pg_trgm`) and warehouse sink for analytics


