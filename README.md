# az-jobs-mcp

[![npm](https://img.shields.io/npm/v/az-jobs-mcp)](https://www.npmjs.com/package/az-jobs-mcp)
[![CI](https://github.com/elshanx/az-jobs-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/elshanx/az-jobs-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

MCP server for job boards in Azerbaijan. Ask Claude, Codex, Gemini CLI, Cursor, Copilot or any MCP app to find jobs, internships, trainings and companies on [jobsearch.az](https://jobsearch.az), [Glorri](https://jobs.glorri.az), [Staffy](https://staffy.az) and [SmartJob](https://smartjob.az).

No login. No API key.

**[Try it in the browser](https://az-jobs-chat.netlify.app)**: ask a question or search jobsearch.az, with nothing to install. The web page covers jobsearch.az only and gives 3 AI answers a day. The MCP server has all four sites. The code of the page is in [`web/`](web): Next.js, the AI SDK and this server over HTTP, with [quality results](web/README.md#results).

> Unofficial. Not affiliated with jobsearch.az, Glorri, Staffy or SmartJob.

## What to ask

After you install it, ask your assistant:

- "Find React jobs in Baku on jobsearch.az and Glorri."
- "Show internship programs and trainings that are open now."
- "Which IT jobs in Baku show a salary? Sort by newest."
- "What does PASHA Bank have open, and how do I apply?"
- "Read this job and tell me if my CV fits it: <link>"

## Install

Works with Claude Code, Claude Desktop, Codex, Gemini CLI, GitHub Copilot, Cursor, Windsurf, Zed, JetBrains, Kiro, Cline, Roo Code, Continue, opencode, Goose, LM Studio, Warp and any other MCP app, with any model. Needs Node 22.18 or later.

**Claude Code**

```bash
claude mcp add az-jobs -- npx -y az-jobs-mcp
```

**Codex**

```bash
codex mcp add az-jobs -- npx -y az-jobs-mcp
```

**Other apps:** add this to the app's MCP config.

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

<details>
<summary>VS Code, Zed, opencode, Continue and Goose use other formats</summary>

**VS Code**

```bash
code --add-mcp '{"name":"az-jobs","command":"npx","args":["-y","az-jobs-mcp"]}'
```

**Zed** (settings file)

```json
{
  "context_servers": {
    "az-jobs": { "command": "npx", "args": ["-y", "az-jobs-mcp"] }
  }
}
```

**opencode** (`opencode.json`)

```json
{
  "mcp": {
    "servers": {
      "az-jobs": { "type": "local", "command": ["npx", "-y", "az-jobs-mcp"] }
    }
  }
}
```

**Continue** (`config.yaml`)

```yaml
mcpServers:
  - name: az-jobs
    command: npx
    args: ['-y', 'az-jobs-mcp']
```

**Goose** (`~/.config/goose/config.yaml`)

```yaml
extensions:
  az-jobs:
    name: az-jobs
    type: stdio
    cmd: npx
    args: ['-y', 'az-jobs-mcp']
    enabled: true
```

</details>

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

### Staffy

| Tool                 | What it does                                                  |
| -------------------- | ------------------------------------------------------------- |
| `staffy_search_jobs` | Browse jobs by category and city. Up to 20 per page.          |
| `staffy_get_job`     | Get the description, salary, deadline and company of one job. |

- Staffy has no text search here, because its `robots.txt` does not allow search pages. Browse by category.
- For the next page, pass `next_page` back as `page`.

### SmartJob

| Tool                   | What it does                                                                  |
| ---------------------- | ----------------------------------------------------------------------------- |
| `smartjob_search_jobs` | Search all open jobs by title. 20 results per call.                           |
| `smartjob_get_job`     | Get the description, company, deadline, conditions and apply link of one job. |

- Company, location and salary are in the search results only for the newest 100 jobs. For older jobs the title comes from the link, so it has no Azerbaijani letters.
- For the next results, pass `next_offset` back as `offset`.

### All sites

- Every tool except the SmartJob tools takes `lang`: `az`, `en` (default) or `ru`. Labels are translated. Job titles and descriptions stay in the language of the employer.
- All tools are read-only.

## How it works

The sites have no public API documentation. The server calls the same JSON endpoints that the sites' own web pages call:

- jobsearch.az: `api.jobsearch.az`, with a random anonymous `X-Guest-Token`, the same as the website makes for each new visitor.
- Glorri: the public job search API. Job details come from the job page HTML, because there is no API for them.
- Staffy: the public list and job pages. The server uses only pages that its `robots.txt` allows, and names itself in `User-Agent`.
- SmartJob: the public job feed, the sitemap and the job pages, all allowed by its `robots.txt`. The server keeps the job list for 5 minutes.

## Limits

- The same job can be on more than one site. In one sample on 2026-12-23, 48 of 187 recent jobs from Glorri and jobsearch.az were also in the newest 100 on Staffy, with the same company and title.
- The APIs are not documented. If a site changes, a tool can stop working. This happened once already: in December 2026 jobsearch.az moved from Nuxt to Next.js and replaced its whole API. Please [open an issue](https://github.com/elshanx/az-jobs-mcp/issues/new/choose) when a tool breaks.
- A new Glorri page layout can break `glorri_get_job`.
- Glorri search matches the exact text in job titles and company names, not descriptions. When a search on Glorri, jobsearch.az or SmartJob finds fewer than 5 jobs, the server also searches the same words in Azerbaijani, English and Russian, and puts those jobs in a separate `related` list.
- A search for a stack (`frontend`, `backend`, `react`, `java`) returns only jobs of that stack. The server drops titles that name another stack and reads up to 10 unclear jobs per search step to check them. The words are in `src/stack.ts`.
- Job titles and descriptions are written by employers. Treat them as untrusted text, the same as any web page.
- There are no account actions (apply, favorites, subscriptions), because they need a signed-in user.

## Next sites

boss.az and hellojob.az forbid automated access, so they need permission first. [Ask for a site](https://github.com/elshanx/az-jobs-mcp/issues/new?template=site_request.yml) or add one yourself: see [CONTRIBUTING.md](CONTRIBUTING.md).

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
