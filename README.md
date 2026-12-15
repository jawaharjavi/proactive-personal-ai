# Proactive Personal AI Assistant

A full-stack email assistant for the GoTec.AI technical assignment. It monitors Gmail, identifies actionable messages, creates prioritized tasks and alerts, maintains one persistent chat session, and drafts replies with explicit approval before any send.

## Features
- React + Vite single-chat workspace with task inbox, alerts, and settings.
- Gmail OAuth 2.0 with read, compose, and send scopes.
- Proactive background scans with processed-message deduplication.
- OpenAI-compatible email reasoning with a deterministic no-key fallback.
- SQLite persistence for chat history, tasks, notifications, settings, and processed email IDs.
- **End-to-end MCP integration**: the Express backend starts an MCP stdio client; Gmail search, message reads, thread reads, profile lookup, draft creation, and approved sending are performed through MCP tools.
- Draft creation never sends. Sending is a separate MCP tool and API endpoint requiring explicit `approved: true`.

## Architecture
```text
React + Vite UI -> Express REST API -> SQLite
                          |
                          +-> MCP stdio client -> MCP server
                          |                         |
                          |                         +-> Gmail API
                          |
                          +-> AI analyzer (OpenAI-compatible)
                          |
                          +-> Background monitor -> tasks + alerts
```

## Requirements
- Node.js 22+
- Google Cloud project with Gmail API enabled
- OAuth 2.0 Web application credentials
- Optional OpenAI-compatible API key

## Setup
1. Install Node.js 22 or newer.
2. Clone or download this repository and open a terminal in its root folder.
3. Install dependencies: `npm install`.
4. Copy `server/.env.example` to `server/.env`.
5. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI=http://localhost:4000/api/auth/google/callback`, and a long random `SESSION_SECRET`. Set `TOKEN_ENCRYPTION_KEY` to a separate random 32-byte key (generate with `openssl rand -hex 32`) to encrypt Gmail OAuth tokens at rest. Set `OPENAI_API_KEY` optionally.
6. In Google Cloud Console, enable Gmail API, configure the OAuth consent screen, and add `http://localhost:4000/api/auth/google/callback` as an authorized redirect URI.
7. Start the app: `npm run dev`.
8. Open `http://localhost:5173`, choose **Connect Gmail**, grant access, then click **Scan inbox**.

The API automatically starts its MCP stdio server process. You do not need to start the MCP server separately when running the app.

## Environment
See `server/.env.example` and root `.env.example`. Never commit `.env`, OAuth secrets, refresh tokens, or real email content. The `.gitignore` excludes these local files.

## MCP tools
The MCP server is available over stdio. It shares the API's SQLite database and Gmail token store.

| Tool | Purpose |
|---|---|
| `search_emails` | Search Gmail messages and return metadata |
| `read_email` | Read a message by Gmail message ID |
| `read_thread` | Read a full conversation thread |
| `get_gmail_profile` | Return the connected Gmail profile |
| `list_open_tasks` | Retrieve prioritized open tasks |
| `create_email_draft` | Create a Gmail draft; never sends |
| `send_email_draft` | Send only with `approved: true` |

To connect an external MCP client, launch `node /absolute/path/to/server/src/mcp/server.js` with working directory set to the `server` folder.

## API overview
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/status` | Gmail and AI status |
| GET | `/api/auth/google` | Start Gmail OAuth |
| GET | `/api/tasks` | List tasks |
| PATCH | `/api/tasks/:id` | Mark open, completed, or dismissed |
| GET | `/api/notifications` | List alerts |
| POST | `/api/scan` | Trigger an inbox scan |
| GET/POST | `/api/messages`, `/api/chat` | Read/send chat messages |
| POST | `/api/tasks/:id/draft` | Create a reply draft for a task |
| POST | `/api/drafts` | Create a Gmail draft |
| POST | `/api/drafts/:id/send` | Send only with `{ "approved": true }` |

## Demo walkthrough (3–5 minutes)
1. Show the single chat workspace, task list, alert feed, and assistant status.
2. Connect a dedicated test Gmail account through OAuth.
3. Send the test inbox a request email with a clear deadline.
4. Click **Scan inbox** and show the proactively created task and alert without typing a prompt.
5. Ask “What needs my attention today?” and show the task-aware response.
6. Create a reply draft and show it in Gmail Drafts; confirm it remains unsent.
7. Mark the task complete and show it leaving the open queue.

## Submission status
- Source repository, setup instructions, architecture overview, and timed demo script are included.
- Automated tests, dependency audit, and frontend build run in GitHub Actions.
- **Demo video is the only external submission item still pending**: record it after configuring Google OAuth and connecting a dedicated test Gmail account. Follow `docs/DEMO_SCRIPT.md`, upload the recording to an allowed video host or assignment portal, and add the shareable link here.

## Security and limitations
- Use a dedicated test Gmail account; never commit credentials, tokens, or real email content.
- OAuth callback validates a one-time state value to mitigate login CSRF. Gmail OAuth tokens are encrypted at rest using AES-256-GCM with `TOKEN_ENCRYPTION_KEY` (or the strong `SESSION_SECRET` as fallback).
- Sending requires an explicit approval flag; draft creation never sends.
- SQLite and the single-process poller are suitable for a demo, not a hardened multi-user deployment.
- Production hardening should add authenticated/CSRF-protected API sessions, rate limits, audit logs, distributed scheduling, and tenant isolation.
- Deadline extraction is model-assisted; review inferred dates. The no-key fallback is heuristic and intended only for local smoke tests.
- Google OAuth consent-screen verification may be required for external users.

Private assignment project; add a license only if you intend to publish it openly.
## 🎥 Project Demo Video

Watch the complete 4 minutes 44 seconds demo of Proactive Personal AI:

[▶ Watch Demo Video](https://drive.google.com/file/d/1M4uOoqSYah7uT9S1TxN5_om3bG1WvAzX/view?usp=sharing)
