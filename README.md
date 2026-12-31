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
an ephemeral, read-only Codex app-server thread in a temporary directory.
Chat refuses to start a turn if the CLI reports connected MCP servers. Use only
with trusted inputs. Do not expose the dev server through a tunnel or proxy.
Stop the server before switching providers. Settings are server-side only.

Both modes use the same public content from `content/site.ts`,
not retrieval or Bedrock. Completed replies are saved in session storage per tab and
provider, including across reloads. Use Reset Chat to clear the current conversation.
Leaving the page stops an unfinished reply. Stop generating discards the partial
answer; Retry resends the question. Regenerate replaces only the last exchange.
A stale tab must reload if the server switches providers.

## Measuring streaming performance

With the dev server running, run `node scripts/benchmark.mjs` for Ollama or
`CHAT_PROVIDER=codex node scripts/benchmark.mjs` for Codex. An optional first
argument specifies the loopback URL. Each run sends two standalone test questions
and prints answers, chunk counts and server-side milliseconds to first visible
text and completion. Codex runs consume subscription usage. Restart the dev
server with a different `OLLAMA_MODEL` to compare installed models. Note cold
starts separately. The chat route sends newline-delimited JSON and requires an
`X-Chat-Provider` header matching the server; clients cannot select the provider.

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
