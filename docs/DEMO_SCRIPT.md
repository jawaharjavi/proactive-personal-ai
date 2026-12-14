# 4-Minute Demo Recording Script

Use a dedicated test Gmail account and a clean browser profile. Do not show real email, OAuth secrets, API keys, or personal data. Record the browser and microphone with OBS or another screen recorder.

## Before recording
- Configure `server/.env` using `server/.env.example`.
- In Google Cloud, enable Gmail API and set the authorized redirect URI to `http://localhost:4000/api/auth/google/callback`.
- Add the test Gmail account to the OAuth consent screen's test users.
- Start the app with `npm install` and `npm run dev`.
- Connect the test Gmail account.
- Send it a sample email: “Please review the proposal and send feedback by Friday.”
- Confirm that the email is visible in the test inbox.

## Recording timeline

### 0:00–0:35 — Product overview
Show the dashboard. Explain that the app has one persistent assistant chat, an action-item inbox, proactive alerts, and a background email monitor.

### 0:35–1:10 — Gmail + MCP connection
Show Gmail as connected. Briefly explain that the backend talks to Gmail through its MCP stdio server and exposes search, read-email, read-thread, draft, and approved-send tools.

### 1:10–2:00 — Proactive detection
Click **Scan inbox** without typing a prompt. Show the new task and alert generated from the sample email. Explain how the assistant uses the email and recent conversation thread to identify the request and deadline.

### 2:00–2:40 — Context and reasoning
Ask “What needs my attention today?” Show the assistant answering from the open task context.

### 2:40–3:25 — Draft, not send
Click **Create draft** on the task. Open Gmail Drafts and show the reply draft. State clearly that draft creation does not send the email and sending is separately gated by explicit approval.

### 3:25–4:00 — Task completion + close
Mark the task complete. Show it leaving the open queue. Close by summarizing proactive monitoring, task tracking, MCP integration, and approval-first email actions.

## After recording
- Review the video for accidental exposure of personal data or credentials.
- Keep the recording between 3 and 5 minutes.
- Upload the video to the submission location requested by the assignment and add its link to the repository README.
