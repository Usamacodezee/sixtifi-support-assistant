# Sixtifi Support Assistant — Backend Architecture & Operations Guide

This document describes how to design and manage the **Sixtifi Support Assistant**, **Separate Live Agent Chat**, **Optional Ticket Escalation**, and **Question-Wise Knowledge Base Search** on the backend in a production multi-tenant HRMS environment.

---

## 1. Core Architectural Principle: Separate Threads, Unified Context

**Assistant Chat** and **Live Agent Chat** are distinct conversation sessions with different lifecycles, SLAs, and data models:

1. **Assistant Session (`channel_type = "assistant"`)**
   - Stateless or short-lived automated session.
   - Handles intent detection, question-wise KB retrieval, guided troubleshooting, and feedback collection.
   - Zero agent capacity consumed.
2. **Live Agent Session (`channel_type = "agent"`)**
   - Stateful real-time conversation between an employee and a human support specialist.
   - Can be started **directly** by the employee (without creating a ticket) or **handed off** from an Assistant session with a structured context snapshot (`handoff_summary`, `source_assistant_session_id`).
   - Only creates a formal **Support Ticket** if the agent or employee explicitly chooses **Convert to Ticket / Raise Request** (e.g., for Payroll audit, IT hardware, or multi-day SLA tracking).

```
Employee Opens Widget
  ├── Assistant Chat (Automated KB + Troubleshooting)
  │      ├── Resolved -> Feedback (Deflection)
  │      └── Unresolved / User Requests Human
  │             ├── Option A: Live Agent Chat (No Ticket Required)
  │             │      ├── Resolved in Chat -> Closed (No Ticket)
  │             │      └── Needs Backend/IT Follow-up -> Convert to Ticket
  │             └── Option B: Raise Support Request -> Ticket Created
  └── Direct Live Agent Chat (Skips Bot, No Ticket Required)
```

---

## 2. Recommended PostgreSQL Database Schema

All tables should be scoped by `tenant_id` (organization/company ID) for strict multi-tenant isolation.

### 2.1 `support_chat_sessions`

Stores both Assistant and Live Agent chat sessions cleanly separated by `channel_type`.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` (PK) | Unique session identifier |
| `tenant_id` | `UUID` (Indexed) | Sixtifi organization ID |
| `employee_id` | `UUID` (Indexed) | Employee who initiated the chat |
| `channel_type` | `ENUM('assistant', 'agent')` | Separates bot vs. human agent chat |
| `hrms_module` | `VARCHAR(40)` | `attendance`, `leave`, `payroll`, `profile`, `expenses`, `help-center` |
| `status` | `ENUM('active', 'queued', 'assigned', 'resolved', 'closed')` | `queued`/`assigned` apply to `agent` sessions |
| `assigned_agent_id` | `UUID` (Nullable, Indexed) | Assigned support specialist for `agent` sessions |
| `source_session_id` | `UUID` (Nullable, FK) | Links an `agent` session back to the prior `assistant` session |
| `handoff_summary` | `JSONB` (Nullable) | Prefilled intent, attempted steps, and original query |
| `linked_ticket_id` | `UUID` (Nullable, FK) | Populated **only** if explicitly converted to a ticket |
| `awaiting_reply_from` | `VARCHAR(10)` (Nullable) | `'employee'` or `'agent'` — drives inactivity timer |
| `inactivity_deadline_at` | `TIMESTAMPTZ` (Nullable) | `NOW() + 30 min` when `awaiting_reply_from = 'employee'` |
| `close_reason` | `VARCHAR(40)` (Nullable) | `'agent_resolved'`, `'user_inactivity_timeout'`, `'converted_to_ticket'`, `'employee_closed'` |
| `created_at` | `TIMESTAMPTZ` | Session start time |
| `closed_at` | `TIMESTAMPTZ` | Resolution/close timestamp |

```sql
CREATE INDEX idx_sessions_inactivity_deadline
  ON support_chat_sessions (inactivity_deadline_at)
  WHERE status = 'assigned'
    AND channel_type = 'agent'
    AND awaiting_reply_from = 'employee'
    AND inactivity_deadline_at IS NOT NULL;
```

### 2.2 `support_chat_messages`

Stores messages for each session independently.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `UUID` (PK) | Message ID |
| `session_id` | `UUID` (FK -> `support_chat_sessions.id`) | Belongs strictly to one session |
| `sender_type` | `ENUM('employee', 'assistant', 'agent', 'system')` | Clear sender identity |
| `sender_id` | `UUID` (Nullable) | Employee ID or Agent ID (`NULL` for bot/system) |
| `message_type` | `ENUM('text', 'answer', 'clarification', 'troubleshooting', 'escalation', 'attachment')` | Structured rendering type |
| `body` | `TEXT` | Message text |
| `metadata` | `JSONB` | Article citations, steps, feedback status, or attachment URLs (S3 presigned keys) |
| `created_at` | `TIMESTAMPTZ` | Ordered cursor for pagination |

### 2.3 `support_agents` & `agent_presence`

Manages live support capacity, skills, and routing.

| Column | Type | Notes |
| --- | --- | --- |
| `agent_id` | `UUID` (PK) | Support user ID |
| `tenant_id` | `UUID` | Organization or global Sixtifi support pool |
| `specialties` | `TEXT[]` | e.g., `['attendance', 'leave']` or `['payroll', 'expenses']` |
| `availability` | `ENUM('online', 'busy', 'away', 'offline')` | Real-time status |
| `max_concurrent_chats` | `INT` | Default `5` |
| `active_chat_count` | `INT` | Maintained atomically in Redis + DB |
| `last_heartbeat_at` | `TIMESTAMPTZ` | Detects disconnected agent tabs |

### 2.4 `kb_articles` & `kb_article_qa_sections` (Question-Wise KB)

To support **question-wise AI-like answers** without hallucination, split every article into indexable Q&A sections:

| Table | Key Columns | Purpose |
| --- | --- | --- |
| `kb_articles` | `id`, `tenant_id`, `title`, `category`, `module`, `status`, `updated_at` | Parent article metadata |
| `kb_article_qa_sections` | `id`, `article_id`, `question`, `question_variants` (`TEXT[]`), `direct_answer`, `steps` (`JSONB`), `search_vector` (`TSVECTOR`), `embedding` (`VECTOR(1536)` optional) | Question-level matching & direct snippet extraction |

---

## 3. Real-Time Transport & API Architecture

### 3.1 Dual-Channel Communication

- **REST APIs** for history loading, session creation, KB search, feedback submission, and ticket conversion.
- **WebSockets (Socket.IO / native WS) or SSE + REST** for live agent chat:
  - Room naming: `session:{sessionId}` and `agent-queue:{tenantId}:{module}`.
  - **Redis Pub/Sub** adapter so multiple backend Node.js/NestJS/Fastify pods can broadcast typing indicators, read receipts, and agent messages reliably.

### 3.2 Core REST Endpoints

```text
# Assistant Chat (Automated)
POST   /api/v1/support/assistant/sessions
POST   /api/v1/support/assistant/sessions/:sessionId/query
POST   /api/v1/support/assistant/sessions/:sessionId/feedback
GET    /api/v1/support/assistant/sessions/:sessionId/messages

# Live Agent Chat (Separate Session, No Ticket Required)
POST   /api/v1/support/agent/sessions                  # Starts or resumes active agent chat
GET    /api/v1/support/agent/sessions/:sessionId/messages
POST   /api/v1/support/agent/sessions/:sessionId/messages
POST   /api/v1/support/agent/sessions/:sessionId/resolve  # Marks resolved without ticket
POST   /api/v1/support/agent/sessions/:sessionId/convert-to-ticket  # Optional escalation

# Agent Workbench (Admin / Support Portal)
GET    /api/v1/agent-desk/queue
POST   /api/v1/agent-desk/sessions/:sessionId/claim
PATCH  /api/v1/agent-desk/presence

# Question-Wise Knowledge Base Search
GET    /api/v1/kb/search?q=...&module=attendance
GET    /api/v1/kb/articles/:articleId
```

---

## 4. Agent Routing, Queueing & SLA Management

1. **Skill-Based Routing**:
   When an employee clicks **Live Agent Chat** from `Payroll`, the router checks `agent_presence` for agents with `'payroll' = ANY(specialties)`, `availability = 'online'`, and `active_chat_count < max_concurrent_chats`, picking the agent with the lowest current load.
2. **Queue Fallback**:
   If all matching agents are at capacity:
   - Session status becomes `queued` with a Redis-backed position counter (`queue_position`).
   - Employee sees *"All Payroll specialists are currently assisting others (Position #2). You can wait here or convert this to a support request."*
3. **Context Handoff Without Ticket**:
   If the employee started in **Assistant Chat** and clicked **Chat with Live Agent**, the backend copies a compact `handoff_summary` (last query, detected intent, module, and troubleshooting answers) into the new `agent` session so the agent sees the context immediately without merging the two chat feeds.
4. **Optional Ticket Conversion**:
   Only when the agent clicks **Create Ticket from Chat** (or the employee clicks **Raise Request**), the backend creates a row in `support_tickets` with `source_chat_session_id = session.id` and attaches the formatted transcript.
5. **Queue Wait Timeout (5 min)**:
   If an `agent` session remains `queued` (unassigned) for 5 minutes, notify the employee with an option to **Convert to Ticket** while leaving the chat in queue if they prefer to wait.
6. **Employee Inactivity Auto-Close (25 min warning, 30 min `closed`)**:
   - When an **agent** sends a message, set `awaiting_reply_from = 'employee'` and `inactivity_deadline_at = NOW() + INTERVAL '30 minutes'`.
   - When the **employee** replies, pause the timer (`awaiting_reply_from = 'agent'`, `inactivity_deadline_at = NULL`).
   - At **25 min**, send a system warning: *"Are you still there? This chat will automatically close in 5 minutes if we don't hear back."*
   - At **30 min**, a scheduled worker (every 60s) closes expired chats as **`closed`** (never `resolved`) with `close_reason = 'user_inactivity_timeout'`, decrements `active_chat_count`, emits `session:closed`, and keeps them excluded from Resolution Rate analytics:

```sql
WITH expired AS (
  SELECT id, assigned_agent_id, tenant_id
  FROM support_chat_sessions
  WHERE status = 'assigned'
    AND channel_type = 'agent'
    AND awaiting_reply_from = 'employee'
    AND inactivity_deadline_at <= NOW()
  ORDER BY inactivity_deadline_at ASC
  LIMIT 200
  FOR UPDATE SKIP LOCKED
)
UPDATE support_chat_sessions s
SET
  status = 'closed',
  close_reason = 'user_inactivity_timeout',
  closed_at = NOW(),
  awaiting_reply_from = NULL,
  inactivity_deadline_at = NULL
FROM expired e
WHERE s.id = e.id
RETURNING s.id, s.tenant_id, s.assigned_agent_id;
```

---

## 5. Question-Wise Article Search Engine (Backend)

Instead of returning a whole 1,000-word article, the backend ranks `kb_article_qa_sections` directly:

1. **Query Normalization**: Lowercase, strip punctuation, expand HRMS synonyms (`salary slip -> payslip`, `clock out -> punch`).
2. **Hybrid Scoring (PostgreSQL)**:
   - **Exact / Phrase Match** on `question` and `question_variants` (+40 weight).
   - **Full-Text Search** (`ts_rank_cd(search_vector, plainto_tsquery('english', $q))`) (+30 weight).
   - **Active Module Boost** (`article.module = $module`) (+10 weight).
   - *(Optional AI upgrade)* **Semantic Cosine Similarity** via `pgvector` (`1 - (embedding <=> $queryEmbedding)`) (+35 weight).
3. **Response Shape**:
   Return the top matched `qa_section` (`direct_answer`, `steps`, `article_id`, `section_anchor`) plus 2–3 related `question` suggestions from the same or neighboring articles.

---

## 6. Security, Privacy & Auditability

- **Tenant Isolation**: Every SQL query and WebSocket room join validates `jwt.tenant_id === session.tenant_id`.
- **Role-Based Access Control (RBAC)**:
  - `employee`: Can only read/write their own `assistant` and `agent` sessions.
  - `support_agent`: Can view `queued` sessions in their tenant/specialty and `assigned` sessions where `assigned_agent_id === user.id`.
- **PII & Attachment Security**: Files uploaded in chat use short-lived S3 presigned URLs, antivirus scanning before attachment links become clickable, and no sensitive payroll/bank data is stored in analytics logs.
