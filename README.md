# az-jobs chat

Ask for a job in Azerbaijan in your own words. The app searches jobsearch.az, streams an answer and shows each job as a card that links to the original post.

It is built on [az-jobs-mcp](https://github.com/elshanx/az-jobs-mcp), an MCP server for Azerbaijani job sites. This app uses only its jobsearch.az tools.

## Run it

You need Node 22.18 or later and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev --port 3100
```

Add a free [Groq key](https://console.groq.com/keys) to `.env.local` for AI answers. Without a key, questions run as a keyword search and the app says so.

To change the model, set `AI_MODEL` to `groq/<model>` or `google/<model>`.

## How it works

1. `app/api/mcp` serves the MCP server over HTTP. Any MCP client can use it.
2. `app/api/chat` gives the model two tools, search and read. Each tool calls that same MCP handler with the AI SDK's MCP client. The call stays in the process, so there is no network trip back to the app.
3. The browser shows the steps, the text and the jobs while they stream.

Choices that keep it free and accurate:

- A search sends the model at most 8 jobs, with short fields. A post's text is cut at 1,500 characters, and email addresses and phone numbers are removed first.
- The city and filter ids are in the instructions, so most questions should need 2 model requests, not 3.
- A link in an answer works only if a tool returned that job. Other links become plain text.
- Search results are kept in memory for 5 minutes, to send jobsearch.az fewer requests.

## Limits

- Each visitor gets 3 AI questions a day, counted in a cookie. Clearing cookies resets it. The hard limit is the Groq free plan: 10 requests a minute, 100 a day, 8,000 tokens a minute and 200,000 a day for `openai/gpt-oss-120b` ([Groq docs](https://console.groq.com/docs/rate-limits), read on 31 December 2026).
- When a limit is reached, or no key is set, the app says which one and runs a normal search.
- Many posts name no city. A city search that finds few jobs also shows matches with no confirmed city, in a separate list.
- `/api/mcp` has no limit of its own. Add one before you put the app online.

## Recorded examples

`pnpm record` asks the model real questions and saves every streamed part, with its timing, in `recordings/`. The app replays them through the same stream as a live answer and labels them with their date. Pauses longer than 0.9 seconds are shortened.

## Checks

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

These use saved responses and never call a model or jobsearch.az.

## Quality test

`pnpm eval` asks the real model the 20 questions in `evals/questions.ts` and checks:

- it called the right tool
- its filters match the question
- each link in the answer is a job that a tool returned
- each item in a list has such a link
- the answer is short

It waits 65 seconds between questions to stay under the free limits. If the daily quota ends, continue later with `pnpm eval --resume`.

The links are checked exactly. A job named in a sentence without a link is not caught.

### Results

Not run yet: it needs a Groq key.
