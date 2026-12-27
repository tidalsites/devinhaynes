# Devin Haynes — conversational portfolio

## Local chat (Node 24, npm)

Run `npm ci` and then `npm run dev`. Open http://127.0.0.1:3000.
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

Both modes use the same compact public profile in `lib/chat/context.ts`,
not retrieval or Bedrock. History lives in the current tab's React state;
reset or reload to clear it. `npm test` runs offline contract tests.

## Migration status

This is a local review milestone, not a production deployment. `/api/chat`
rejects non-development requests. The existing SES contact action and legacy
Amplify/Terraform files have not been migrated. Do not deploy this branch or
apply/destroy infrastructure as part of local setup.
