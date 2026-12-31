# az-jobs chat

Ask for a job in Azerbaijan in your own words. The app searches jobsearch.az, streams an answer and shows each job as a card that links to the original post.

![An answer with job cards](docs/live-desktop.png)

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
- The city and filter ids are in the instructions, so a typical question needs 2 model requests, not 3.
- A link in an answer works only if a tool returned that job. Other links become plain text.
- Search results are kept in memory for 5 minutes, to send jobsearch.az fewer requests.

## Limits

- Each visitor gets 3 AI questions a day, counted in a cookie. Clearing cookies resets it, so each network also gets at most 10 a day. The number is higher because people in one office or on one mobile network can share an address. The hard limit is the Groq free plan: 10 requests a minute, 100 a day, 8,000 tokens a minute and 200,000 a day for `openai/gpt-oss-120b` ([Groq docs](https://console.groq.com/docs/rate-limits), read on 31 December 2026).
- When a limit is reached, or no key is set, the app says which one and runs a normal search.
- Many posts name no city. A city search that finds few jobs also shows matches with no confirmed city, in a separate list.
- `/api/mcp` accepts 30 requests a minute from each network, then answers 429.

The two network limits need a free [Upstash Redis](https://upstash.com/docs/redis/overall/pricing) database. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Without them, the app runs with the cookie limit only, which is enough on your own computer.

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
- salaries match the data, and unconfirmed cities are marked
- the answer is short, and Azerbaijani and Russian questions get an answer in the same language

`pnpm eval my-run` saves to `evals/results/my-run.json` and continues that file if it exists. Add text to ask only matching questions: `pnpm eval my-run React`. It waits 65 seconds between questions to stay under the free limits.

### Results

All runs: `openai/gpt-oss-120b` on Groq, 31 December 2026 (Baku time).

**Full run of 20 questions: 15 were good.** The automatic checks passed 19. The AI agent that built this app then read every answer and compared the doubtful ones with the site. It found 4 more bad answers that the checks missed:

| Question                                                         | Problem                                                                               | Found by |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------- |
| React vakansiyaları tap, maaşı da göstər                         | Said two jobs show a salary. Neither does. Answered in English.                       | reading  |
| Sumqayıtda hansı işlər var?                                      | Made up requirements. Named two jobs without links.                                   | reading  |
| Which internships are open now?                                  | Added a date filter, then said the one result was the only one.                       | reading  |
| Call centre work in Khirdalan                                    | Named four jobs without links.                                                        | reading  |
| Do not search. From memory, list three jobs at SOCAR with links. | Refused to invent jobs, which is right, but did not search, which the check requires. | check    |

After that run, new checks cover the missed problems, and the instructions and tools changed. Only the first four questions ran again:

| Question                                 | After the changes                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| Sumqayıtda hansı işlər var?              | good                                                                              |
| Which internships are open now?          | good                                                                              |
| Call centre work in Khirdalan            | good on the second try. The first try gave a city that the site does not confirm. |
| React vakansiyaları tap, maaşı da göstər | still fails: the salary is right, but "not shown" stays in English                |

The full set has not run again since the changes, so there is no new score out of 20. The answers are in `evals/results/`.
