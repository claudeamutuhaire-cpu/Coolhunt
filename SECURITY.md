# Security setup

## Required Vercel environment variable

Set `GROQ_API_KEY` in the Vercel project settings for the Coolhunt deployment. Add it to the Production environment (and Preview/Development only if needed). Never put the value in browser JavaScript, HTML, Git commits, screenshots, or chat messages.

Optional:
- `GROQ_MODEL` — defaults to `llama-3.3-70b-versatile`.

The chat widget calls the same-origin `/api/chat` function. That function keeps the Groq credential on the server, validates message roles and lengths, limits conversation size, and applies a basic per-instance rate limit.

## Important: previously exposed credential

A Groq credential was present in the old `hunt-chat.js` file. Removing it from the current version does not remove it from earlier Git commits or make it safe again.

1. Revoke the exposed key in the Groq console immediately.
2. Create a replacement key only after revocation.
3. Add the replacement as the Vercel environment variable `GROQ_API_KEY`.
4. Redeploy the Vercel project so the serverless function receives the new environment variable.
5. Do not reuse the exposed key.

The new key must never be committed to this repository.
