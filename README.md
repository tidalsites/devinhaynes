# Devin Haynes — conversational portfolio

## Local chat (Node 24, npm)

Use `nvm use` if you have nvm. Run `npm ci` and then `npm run dev`. Open http://127.0.0.1:3000.
Start Ollama locally first. The default model is `qwen3:4b`; choose an installed
model that supports JSON schema output with `OLLAMA_MODEL=qwen3:8b npm run dev`.
Ollama must listen on 127.0.0.1:11434. There is no automatic cloud fallback.

For personal testing with the Codex CLI (tested with 0.180.0), sign in with
ChatGPT via `codex login`, check `codex login status`, then run
`CHAT_PROVIDER=codex npm run dev`. This sends the public context and conversation
to Codex and consumes subscription usage. No API key is needed. Each turn runs
an ephemeral, read-only CLI process in a fresh temporary directory. Use only
with trusted inputs. Do not expose the dev server through a tunnel or proxy.
Stop the server before switching providers. Settings are server-side only.

Both modes use the same public content from `content/site.ts`,
not retrieval or Bedrock. History lives in the current tab's React state;
reset or reload to clear it. `npm test` runs offline contract tests.

## Editing public content

Edit `content/site.ts` once. About renders the bio, business, skills and experience;
Portfolio renders projects and any published article links. Contact uses the same
social links. For a project screenshot, place the file in `public/` and set `image`
to its filename. Omit `image` for a text-only entry. Use only public article URLs.

`lib/chat/context.ts` builds model instructions from these records. No indexing
job is needed. Article summaries are included, not the linked page bodies. Keep
summaries short and public: both providers receive them with each question.
The old documents under `iac/` are not inputs to the app.

## Contact

By default `/contact` offers LinkedIn and GitHub. No credentials are needed.
To enable the form, configure `CONTACT_WEBHOOK_URL` on the server with a trusted
HTTPS endpoint and restart the server. Treat the URL as a secret. The handler
POSTs JSON with `name`, `email` and `description`. A 2xx response means the
endpoint accepted the submission, not that an email arrived. Redirects are
blocked and requests time out after eight seconds. Only use an endpoint approved
to receive visitor data. The local limiter allows ten submissions per minute
per process; add deployment-level spam protection before public use.

## Verification and deployment

Run `npm test`, `npm run lint` and `npm run build` with Node 24. Use npm and
commit `package-lock.json`. No AWS setup, Terraform or credential export is
required. The previous deployment has not been decommissioned. This branch is
for local review: `/api/chat` rejects non-development requests.
