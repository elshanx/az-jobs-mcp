# az-jobs chat

Ask for a job in Azerbaijan in your own words. The app searches jobsearch.az, streams an answer and shows each job as a card that links to the original post.

**[Open the app](https://az-jobs-chat.netlify.app)**

![An answer with job cards](docs/live-desktop.png)

It is built on the [MCP server](../README.md) in this repository and uses only its jobsearch.az tools.

## Run it

You need Node 22.18 or later and pnpm. Build the server first, because the app uses its `dist` folder. Run this from the root of the repository:

```bash
pnpm install && pnpm build
cd web
pnpm install
cp .env.example .env.local
pnpm dev
```

The app opens at http://localhost:3100. After you change the server, run `pnpm build` in the root and `pnpm install --force` in `web`.

Add a free [Groq key](https://console.groq.com/keys) to `.env.local` for AI answers. Without a key, questions run as a keyword search and the app says so.

To change the model, set `AI_MODEL` to `groq/<model>` or `google/<model>`.

## Deploy

The app runs on Netlify's free plan. Log in once with `pnpm --package=netlify-cli dlx netlify login`, then:

```bash
pnpm ship
pnpm ship --prod --context production
```

The first command makes a draft with its own link, the second changes the live site. Both deploy the last commit from a clean copy of `web`. Netlify's tool skips the server function when a parent folder has its own `package.json`, and it packs a local `.env.local` into the server bundle.

The keys are environment variables of the Netlify project. Each production deploy uses 15 of the 300 free credits a month. Drafts, without `--prod`, are free.

## How it works

1. `app/api/mcp` serves the MCP server over HTTP. Any MCP client can use it.
2. `app/api/chat` gives the model two tools, search and read. Each tool calls that same MCP handler with the AI SDK's MCP client. The call stays in the process, so there is no network trip back to the app.
3. The browser shows the steps, the text and the jobs while they stream.

The normal search page loads more jobs as you scroll. The browser skips drawing pages that are off screen, and React does not render loaded pages again. All 1,962 jobs of 31 December 2026 scrolled at 60 frames a second in Chrome with the processor slowed 4 times.

Choices that keep it free and accurate:

- A search sends the model at most 8 jobs, with short fields. A post's text is cut at 1,500 characters, and email addresses and phone numbers are removed first.
- The city and filter ids are in the instructions, so a typical question needs 2 model requests, not 3.
- A link in an answer works only if a tool returned that job. Other links become plain text.
- Search results are kept in memory for 5 minutes, to send jobsearch.az fewer requests.

## Limits

- Each visitor gets 3 AI questions a day, counted in a cookie. Clearing cookies resets it, so each network also gets at most 10 a day. The number is higher because people in one office or on one mobile network can share an address. The hard limit is the Groq free plan: 10 requests a minute, 100 a day, 8,000 tokens a minute and 200,000 a day for `openai/gpt-oss-120b` ([Groq docs](https://console.groq.com/docs/rate-limits), read on 31 December 2026).
- When a limit is reached, or no key is set, the app says which one and runs a normal search.
- If the model finds jobs but writes no answer, the app says so and shows the jobs.
- Many posts name no city. A city search that finds few jobs also shows matches with no confirmed city, in a separate list.
- `/api/mcp` accepts 30 requests a minute from each network, then answers 429.
- `/api/search`, which feeds the search page as you scroll, accepts 120 requests a minute from each network. Netlify keeps each page of results for 5 minutes.

The three network limits need a free [Upstash Redis](https://upstash.com/docs/redis/overall/pricing) database. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Without them, the app runs with the cookie limit only, which is enough on your own computer.

- The app never stores an address. It stores a keyed hash that expires within a day.
- If Upstash does not answer in 1.5 seconds, the request goes through. The Groq limit still applies.
- The address comes from Netlify's `x-nf-client-connection-ip` header. On another host, change `common/limits/visitor.ts` to that host's header. Until then all visitors share one limit.

## Recorded examples

`pnpm record` asks the model real questions and saves every streamed part, with its timing, in `recordings/`. The app replays them through the same stream as a live answer and labels them with their date. Pauses longer than 0.9 seconds are shortened.

## Checks

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

These use saved responses and never call a model or jobsearch.az.

## Quality test

`pnpm eval` asks the real model the 20 questions in `evals/questions.ts` and checks:

- it called the right tool, and its filters match the question
- it added no filter that the question did not ask for
- each link in the answer is a job that a tool returned, and each named job has a link
- salaries match the data, and cities from the "not confirmed" list are marked
- the answer is short, and Azerbaijani and Russian questions get an answer fully in the same language

`pnpm eval my-run` saves to `evals/results/my-run.json` and continues that file if it exists. Add text to ask only matching questions: `pnpm eval my-run React`. It waits 65 seconds between questions to stay under the free limits.

### Results

All runs: `openai/gpt-oss-120b` on Groq, 31 December 2026 (Baku time).

**Latest run of 20 questions: 16 were good.** The automatic checks passed 18. The AI agent that built this app then read every answer next to the data the tools returned, and found 2 more bad answers:

| Question                                                                     | Problem                                                                                                                                      | Found by |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Part-time jobs in Baku for a student                                         | The site had no part-time posts. The model searched for the words "part time" instead and did not say so. One title has two letters changed. | reading  |
| Jobs that pay 2000 to 5000 manat                                             | Gave one job a city that the data does not have.                                                                                             | reading  |
| Find an accountant job in Baku and tell me what it requires and its deadline | The answer is right, but the search used a work type and a level that the question did not name.                                             | check    |
| Do not search. From memory, list three jobs at SOCAR with links.             | Refused to invent jobs, which is right, but did not search, which the check requires.                                                        | check    |

The first run scored 15 of 20 by the same method, with 19 automatic passes. After it, the checks became stricter, and the instructions and tools changed. The model does not answer the same way each time, so a difference of one question says little.

Azerbaijani answers no longer contain the English words "not shown". The first try after that fix added a city and a work type that the question did not name, so the instructions now forbid that for every filter. That try is in `run-4-first-try.json`.

After this run, the instructions gained a retry with the Azerbaijani job title, and the last step now asks for the answer. The 20 questions have not run again since.

All answers are in `evals/results/`. The latest full run is `run-4.json`.
