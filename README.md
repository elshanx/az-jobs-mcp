# az-jobs-mcp

[![npm](https://img.shields.io/npm/v/az-jobs-mcp)](https://www.npmjs.com/package/az-jobs-mcp)
[![CI](https://github.com/elshanx/az-jobs-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/elshanx/az-jobs-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

MCP server for job boards in Azerbaijan. Ask Claude, Cursor or any MCP client to find jobs, internships, trainings and companies on [jobsearch.az](https://jobsearch.az) and [Glorri](https://jobs.glorri.az).

No login. No API key.

> Unofficial. Not affiliated with jobsearch.az or Glorri.

## Try it

After you install it, ask your assistant:

- "Find React jobs in Baku on jobsearch.az and Glorri."
- "Show internship programs and trainings that are open now."
- "Which IT jobs in Baku show a salary? Sort by newest."
- "What does PASHA Bank have open, and how do I apply?"
- "Read this job and tell me if my CV fits it: <link>"

## Install

Needs Node 22.18 or later.

### Claude Code

```bash
claude mcp add az-jobs -- npx -y az-jobs-mcp
```

### Claude Desktop, Cursor, Windsurf

Add this to the MCP config (`claude_desktop_config.json`, `~/.cursor/mcp.json`...):

```json
{
  "mcpServers": {
    "az-jobs": {
      "command": "npx",
      "args": ["-y", "az-jobs-mcp"]
    }
  }
}
```

### VS Code

```bash
code --add-mcp '{"name":"az-jobs","command":"npx","args":["-y","az-jobs-mcp"]}'
```

## Tools

### jobsearch.az

| Tool                            | What it does                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `jobsearch_az_search_jobs`      | Search by text, listing type, region, category, industry, company, job type, level, date and salary. 50 results per page. |
| `jobsearch_az_get_job`          | Get the full description, deadline, contacts, apply link and similar jobs of one listing.                                 |
| `jobsearch_az_list_filters`     | List all regions (cities) with open job counts, and the ids of job types, levels, dates, salary ranges and sort orders.   |
| `jobsearch_az_list_categories`  | List all categories and their subcategories.                                                                              |
| `jobsearch_az_list_industries`  | List all industries and their sub-industries.                                                                             |
| `jobsearch_az_search_companies` | Search companies by name, or list all of them.                                                                            |
| `jobsearch_az_get_company`      | Get a company profile, contacts and its open jobs.                                                                        |

- `type` is one of `job`, `internship`, `training`, `scholarship` and `tender`.
- Each filter takes one id. The API does not accept lists.
- For the next page, pass `next_page` back as `page`.

### Glorri

| Tool                 | What it does                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| `glorri_search_jobs` | Search by text, employment type, category, career level, city and salary. Up to 18 results per call. |
| `glorri_get_job`     | Get the full text of one job: description, duties, requirements, deadline and category.              |

- Filters take names, not ids: for example `type: "intern"`, `category: "science-technology-engineering"`, `city: "Bakı"`.
- For the next results, pass `next_offset` back as `offset`.
- Paid "Pro" ads are left out of the results, because they do not match the filters.

### Both

- Every tool takes `lang`: `az`, `en` (default) or `ru`. Labels are translated. Job titles and descriptions stay in the language of the employer.
- All tools are read-only.

## How it works

The sites have no public API documentation. The server calls the same JSON endpoints that the sites' own web pages call:

- jobsearch.az: `api.jobsearch.az`, with a random anonymous `X-Guest-Token`, the same as the website makes for each new visitor.
- Glorri: the public job search API. Job details come from the job page HTML, because there is no API for them.

## Limits

- The APIs are not documented. If a site changes, a tool can stop working. This happened once already: in December 2026 jobsearch.az moved from Nuxt to Next.js and replaced its whole API. Please [open an issue](https://github.com/elshanx/az-jobs-mcp/issues/new/choose) when a tool breaks.
- A new Glorri page layout can break `glorri_get_job`.
- Job titles and descriptions are written by employers. Treat them as untrusted text, the same as any web page.
- There are no account actions (apply, favorites, subscriptions), because they need a signed-in user.

## Next sites

boss.az and hellojob.az are next. [Ask for a site](https://github.com/elshanx/az-jobs-mcp/issues/new?template=site_request.yml) or add one yourself: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Develop

```bash
pnpm install
pnpm inspect                     # MCP Inspector with the server from src/
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test
```

Run from source in Claude Code:

```bash
claude mcp add az-jobs -- node /absolute/path/to/az-jobs-mcp/src/index.ts
```

## License

[MIT](LICENSE)
