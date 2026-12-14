# Architecture Overview

## Components
- React + Vite frontend: one chat session, action-item inbox, alerts, and settings.
- Express API: OAuth callback, task state, notifications, chat, drafts, and manual scans.
- MCP client: the API starts a local stdio MCP server process and invokes named tools.
- MCP server: Gmail search, email read, thread read, profile, draft creation, and explicitly approved send tools.
- Gmail adapter: OAuth token persistence and Gmail API operations. All runtime email reads and actions are called through MCP tools.
- Background monitor: periodic MCP-based inbox scans, duplicate prevention, AI analysis, task and alert persistence.
- SQLite: chat messages, tasks, notifications, settings, and processed message IDs.
- AI analyzer: OpenAI-compatible reasoning for actionable requests, priority, deadlines, and suggested actions; deterministic fallback for smoke testing.

## Data flow
1. User connects a dedicated Gmail account through OAuth. The callback validates a one-time state value.
2. Express starts an MCP stdio client connected to the local MCP server.
3. The monitor calls `search_emails` through MCP and reads each unprocessed message through `read_email`.
4. Analyzer identifies actionable requests, priority, deadline hints, and suggested actions.
5. Tasks and proactive notifications are persisted in SQLite and surfaced in the UI.
6. Chat uses recent conversation and open-task context.
7. Draft creation calls `create_email_draft` through MCP and saves a Gmail draft only.
8. Sending calls `send_email_draft` through MCP and requires an explicit approval flag.

## Trust boundaries
- Secrets are environment variables and excluded by `.gitignore`.
- Gmail API operations are performed by the MCP server process, not directly by UI code.
- Email bodies are treated as untrusted input by the analyzer.
- Draft creation does not send email.
- Sending endpoint checks an explicit approval boolean.

## Production hardening
Add encrypted token storage, authenticated sessions, CSRF protection on state-changing API routes, rate limits, audit logs, distributed scheduling, and multi-tenant isolation.
