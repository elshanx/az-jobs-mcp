# Contributing

Thanks for your help. Bug reports, new job sites and fixes are all welcome.

## Set up

Needs Node 22.18 or later and pnpm.

```bash
pnpm install
pnpm inspect   # opens the MCP Inspector with the server from src/
```

Node runs the TypeScript files in `src/` directly. `pnpm build` makes `dist/` only for the npm package.

## Before you open a pull request

```bash
pnpm format && pnpm lint && pnpm typecheck && pnpm test
```

Also call the tools you changed against the live site, for example with `pnpm inspect`.

## Add a job site

Each site has its own folder in `src/`, for example `src/glorri/`.

1. Find the JSON API that the site's own pages call (browser DevTools, Network tab). Use HTML only when there is no API.
2. Make `src/<site>/` with the API code and a `tools.ts` that exports `register<Site>(server)`.
3. Start every tool name with the site, for example `boss_az_search_jobs`.
4. Use `safely` and `annotations` from `src/shared.ts`. All tools are read-only.
5. Add a unit test for the query mapping, and register the site in `src/index.ts`.
6. Add the site and its tools to the README.

Only public data. No login, no account actions, no scraping of personal data.

## Commits

Short, lowercase, imperative messages, for example `add boss.az search`.
