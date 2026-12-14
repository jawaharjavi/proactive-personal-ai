# Proactive Personal AI Assistant

A full-stack email assistant built for the GoTec.AI technical assignment. It monitors Gmail, identifies actionable messages, creates prioritized tasks and alerts, maintains a single chat history, and supports approval-first email drafting.

## Features
- React + Vite single-chat workspace with task inbox, alerts, and settings.
- Gmail OAuth 2.0 for inbox monitoring and draft creation.
- Background email scans with processed-message deduplication.
- OpenAI-compatible reasoning with a deterministic no-key fallback.
- SQLite persistence for chat history, tasks, notifications, settings, and processed email IDs.
- MCP stdio tools: `search_emails`, `list_open_tasks`, and `create_email_draft`.
- Approval-first actions: drafts are never sent automatically; sending requires `approved: true`.

## Architecture
```text
React + Vite UI -> Express REST API -> Gmail API / SQLite
                              |---- Background monitor -> AI analyzer
                              |---- MCP stdio server -> email/task tools
```

## Requirements
- Node.js 20+
- Google Cloud project with Gmail API enabled
- OAuth 2.0 Web application credentials
- Optional OpenAI-compatible API key

## Setup
1. Install dependencies: `npm install`.
2. Copy `server/.env.example` to `server/.env`.
3. Set Google OAuth client ID/secret, redirect URI, and a long random `SESSION_SECRET`. Set `OPENAI_API_KEY` optionally.
4. In Google Cloud, enable Gmail API, configure the OAuth consent screen, and add `http://localhost:4000/api/auth/google/callback` as an authorized redirect URI.
5. Run `npm run dev`.
6. Open `http://localhost:5173`, choose Settings → Connect Gmail, then scan the inbox.

## Environment
See `.env.example` and `server/.env.example`. Never commit `.env`, OAuth secrets, refresh tokens, or real email content.

## MCP
Configure an MCP client to launch:
```json
{
  "mcpServers": {
    "proactive-email-assistant": {
      "command": "node",
      "args": ["/absolute/path/to/proactive-personal-ai/server/src/mcp/server.js"],
      "cwd": "/absolute/path/to/proactive-personal-ai/server"
    }
  }
}
```

## Demo (3–5 minutes)
1. Show the dashboard, chat, task list, alert feed, and status.
2. Connect a dedicated test Gmail account.
3. Send it a request email with a deadline.
4. Trigger Scan inbox and show the proactively created task/alert.
5. Ask what needs attention today.
6. Create a Gmail draft and confirm it remains unsent until user approval.
7. Mark a task complete.

## Security and limitations
- Use a dedicated test account; never commit credentials or tokens.
- The send endpoint requires explicit approval; drafts are not sent automatically.
- SQLite and the single-process poller are suitable for a demo, not a hardened multi-tenant deployment.
- Production hardening should add encrypted token storage, CSRF/session protection, rate limiting, distributed scheduling, audit logs, and tenant isolation.
- Deadline extraction is model-assisted; review inferred dates.
- Heuristic fallback is for local smoke tests only.
- Google OAuth verification may be required for external users.

Private assignment project; add a license only if you intend to publish it openly.
