# Architecture Overview

## Components
- React + Vite frontend: one chat session, action-item inbox, alerts, and settings.
- Express API: OAuth callback, task state, notifications, chat, drafts, and manual scans.
- Gmail adapter: OAuth token persistence, message/thread retrieval, draft creation, and approved send.
- Background monitor: periodic inbox scans, duplicate prevention, AI analysis, task and alert persistence.
- SQLite: chat messages, tasks, notifications, settings, and processed message IDs.
- MCP stdio server: search emails, list open tasks, create email drafts.

## Data flow
1. User connects a dedicated Gmail account through OAuth.
2. Monitor periodically fetches recent messages and ignores already processed IDs.
3. Analyzer identifies actionable requests, priority, deadline, and suggested action.
4. Tasks and proactive notifications are persisted in SQLite and surfaced in the UI.
5. Chat uses recent conversation and open task context.
6. Draft creation saves a Gmail draft only. Sending is a separate endpoint requiring explicit approval.

## Trust boundaries
- Secrets are environment variables and excluded by gitignore.
- Gmail access is performed server-side.
- Draft creation does not send email.
- Sending endpoint checks an explicit approval boolean.

## Production hardening
Add encrypted token storage, CSRF protection, secure sessions, rate limits, audit logs, distributed scheduling, and multi-tenant isolation.
