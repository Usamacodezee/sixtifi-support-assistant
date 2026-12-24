# How `sixtify-frontend` (Assistant) and `sixtifi-help-frontend` (Agent Console) Work Together

This guide explains **in simple words** how the **Sixtifi Support Assistant** (inside HRMS `sixtify-frontend`) and the **Agent Console** (inside Help Desk `sixtifi-help-frontend`) connect together — and how **ticket-less live chat** works alongside the existing **ticket chat**.

---

## 1. The Big Picture (Who Uses What?)

Think of the system as **2 frontends talking to 1 shared backend**:

| App | Who Uses It? | What Happens Here? |
|---|---|---|
| **`sixtify-frontend`** *(HRMS)* | **Employees** | Floating **Support Assistant** widget. Employee asks questions to the bot first, or starts a **ticket-less live chat** with a human agent. |
| **`sixtifi-help-frontend`** *(Help Desk)* | **Support Agents & Admins** | 1. **Live Chats Inbox (New):** Where agents pick up and reply to ticket-less chats coming from `sixtify-frontend`.<br>2. **Ticket Chat (Existing):** Formal ticket conversations inside `My Tickets`, `Assigned`, and `All Tickets` (`useTicketChatSocket` + `TicketConversationCard`). |
| **Shared Backend** *(API + WebSocket)* | Both Apps | Stores KB articles, assistant sessions, live chat sessions, and tickets. Pushes real-time messages between `sixtify-frontend` and `sixtifi-help-frontend`. |

---

## 2. Full User Flow (In Simple Words)

### Step 1 — Employee Asks the Bot (Inside `sixtify-frontend`)
1. An employee is working on a page in HRMS (for example: **Attendance → Regularization**).
2. They click the floating **Support Assistant** button.
3. The widget automatically knows:
   - Who the employee is (from their HRMS login token)
   - Which company/tenant they belong to
   - Which HRMS page they are currently on (`module: "attendance"`, `page: "regularization"`)
4. The employee types a question (e.g., *"How do I apply for attendance regularization?"*).
5. The **Assistant** searches the Knowledge Base and gives a direct answer + steps + article link.
   - **If this solves the problem:** Employee clicks **Helpful 👍** and closes the widget.
   - **Result:** Zero agents disturbed. Zero tickets created.

---

### Step 2 — Employee Wants a Human (Still No Ticket!)
1. Suppose the bot couldn't solve the issue, or the employee clicks **"Chat with Support Agent"**.
2. `sixtify-frontend` calls the backend to create a **Live Chat Session** (`channel_type = "agent"`).
   - **Important:** This is **NOT** a ticket. No ticket number (`TKT-xxx`) is created.
3. The backend automatically attaches a small summary from the bot:
   - What the employee asked
   - Which HRMS module they are on (`attendance`)
   - Which KB articles the bot already showed
4. The widget switches to **"Connecting you to an agent..."** and opens a WebSocket room for that chat session (`session:{sessionId}`).

---

### Step 3 — Agent Sees & Replies (Inside `sixtifi-help-frontend`)
1. Support agents are already logged into **`sixtifi-help-frontend`** (where they manage tickets).
2. They have a new **"Live Chats"** tab in the left sidebar (separate from `All Tickets` / `Assigned`).
3. When an employee starts a Live Chat in `sixtify-frontend`:
   - Online agents in `sixtifi-help-frontend` get an instant notification + sound/badge in **Live Chats → Waiting Queue**.
   - An agent clicks **"Accept Chat"**.
4. The agent immediately sees:
   - The real-time chat window
   - A small **Context Card** on the right: Employee name, HRMS module (`Attendance`), and what they already asked the bot (so the agent doesn't ask *"What is your issue?"* all over again).
5. The agent types a reply in `sixtifi-help-frontend` → the employee sees it **instantly** in `sixtify-frontend` (and vice versa).

---

### Step 4 — How the Chat Ends (Two Possible Endings)

#### Ending A: Solved Right in Chat (90% of quick questions)
- Agent answers the question (e.g., *"Your shift cutoff was 10:30 AM, please select 'Forgot Punch'"*).
- Agent clicks **"Resolve Chat"**.
- Both sides see *"Chat resolved"*.
- **No ticket was ever created.** `All Tickets` stays clean and uncluttered.

#### Ending B: Needs Follow-Up / Backend Fix → Convert to Ticket
- Suppose the issue actually needs Payroll team action or a bug fix (e.g., *"Salary calculation mismatch for December"*).
- Inside the Live Chat panel in `sixtifi-help-frontend`, the agent clicks **"Convert to Ticket"**.
- The backend creates a real ticket in `All Tickets` with:
  - Category & Subject pre-filled from the chat summary
  - Full chat transcript attached
  - `linked_ticket_id` saved on the chat session
- From this point on, it follows `sixtifi-help-frontend`'s **existing ticket workflow** (SLA countdown, reassignment, ticket chat via `useTicketChatSocket`, Change History, and resolution).

---

## 3. Ticket Chat vs. Ticket-less Live Chat (How They Stay Separate)

| Feature | Ticket-less Live Chat *(New)* | Existing Ticket Chat *(Already Built)* |
|---|---|---|
| **Where Employee Uses It** | Floating widget in `sixtify-frontend` (HRMS) | `/my-tickets/[id]` in `sixtifi-help-frontend` |
| **Where Agent Uses It** | **Live Chats** inbox in `sixtifi-help-frontend` | `/all-tickets/[id]` & `/my-assigned-tickets/[id]` |
| **Creates a Ticket?** | **No** (unless explicitly converted) | **Yes** (always tied to a `ticketId`) |
| **Has SLA / Escalation / History?** | No — fast, lightweight real-time support | Yes — full SLA timers, status lifecycle, Change History |
| **WebSocket Room** | `session:{sessionId}` | `ticket:{ticketId}` (existing `getTicketChatWsUrl`) |

Because they use separate tables/endpoints (`support_chat_sessions` vs `tickets`), **existing ticket chat in `sixtifi-help-frontend` does not break or change at all.**

---

## 4. How to Integrate Both Apps (Technical Blueprint)

### Part A — Backend (The Bridge Between Both Apps)
Both apps connect to the **same backend base URL** and **same auth token (JWT / session)**:
1. **Authentication:** Employee logs into `sixtify-frontend`; Agent logs into `sixtifi-help-frontend`. Both send their Bearer token / cookie to the backend, which validates `tenant_id` and `user_id`.
2. **REST Endpoints:**
   - Assistant: `POST /api/v1/support/assistant/sessions`, `.../query`, `.../feedback`
   - Live Chat (Employee & Agent): `POST /api/v1/support/agent/sessions`, `GET /api/v1/support/agent/sessions` (queue for agents), `POST .../accept`, `POST .../messages`, `POST .../resolve`, `POST .../convert-to-ticket`
3. **WebSocket Events:**
   - `session:queued` → Notifies online agents in `sixtifi-help-frontend` that a new employee is waiting
   - `session:accepted` → Notifies the employee in `sixtify-frontend` that *"Agent X joined the chat"*
   - `message:new` / `typing` → Real-time messages between employee and agent
   - `session:resolved` / `session:converted_to_ticket` → Closes the live chat cleanly on both sides

---

### Part B — Changes in `sixtify-frontend` (Employee Side)
1. **Host the Floating Assistant Widget:**
   - Package the widget UI (like `sixtifi-support-assistant`) or expose it as a shared component/bundle inside `sixtify-frontend`'s authenticated layout.
2. **Pass Current HRMS Context Automatically:**
   - Read the current route/module in `sixtify-frontend` and pass `{ module, page, route }` to the widget.
3. **Connect Widget to Backend:**
   - Use `sixtify-frontend`'s existing authenticated Axios instance + user token for Assistant REST calls and Live Chat WebSocket.
   - Show two clear modes inside the widget:
     - **Bot Mode** (KB answers + troubleshooting steps)
     - **Live Chat Mode** (real-time agent messages when user clicks *"Chat with Support Agent"*)

---

### Part C — Changes in `sixtifi-help-frontend` (Agent Side)
1. **Add "Live Chats" Route & Sidebar Item:**
   - Add `/live-chats` to `apps/web/components/Drawer/hooks/useDrawerMenuItems.tsx` (protected by a permission key like `live_chats.permissions.view`).
2. **Add Agent Availability Toggle in Header:**
   - Let agents toggle `Online` / `Busy` / `Offline` (heartbeats to backend so only online agents receive new chats).
3. **Build the Live Chats Inbox UI (Reusing Existing Patterns):**
   - **Left Column:** Two tabs — **Waiting Queue** (unassigned chats from `sixtify-frontend`) and **My Active Chats**.
   - **Center Column:** Real-time message thread + composer (reusing the same UI & WebSocket patterns as `TicketConversationCard` and `useTicketChatSocket`).
   - **Right Column:** Employee details, HRMS page context (`module` / `page`), bot handoff summary, **"Resolve Chat"** button, and **"Convert to Ticket"** button (which opens/pre-fills the existing ticket creation flow).
4. **Leave Existing Ticket Chat Untouched:**
   - `useTicketChatSocket.ts` and `TicketConversationCard.tsx` continue handling `/all-tickets/[id]`, `/my-assigned-tickets/[id]`, and `/my-tickets/[id]` with zero changes.

---

## 5. Recommended Rollout Order

1. **Phase 1 — Assistant Only (No Live Chat Yet):**
   - Ship the Assistant widget in `sixtify-frontend` connected to KB Q&A search.
   - If the bot can't help, *"Raise Request"* opens the existing ticket creation flow.
2. **Phase 2 — Ticket-less Live Chat:**
   - Add `support_chat_sessions` + WebSocket rooms on the backend.
   - Add **"Chat with Agent"** in `sixtify-frontend` widget and **"Live Chats"** inbox in `sixtifi-help-frontend`.
3. **Phase 3 — Convert to Ticket & Analytics:**
   - Add **"Convert to Ticket"** in `sixtifi-help-frontend` Live Chats.
   - Track deflection rate (bot solved vs. live chat solved vs. converted to ticket) to improve KB articles over time.
