# az-jobs-mcp

[![npm](https://img.shields.io/npm/v/az-jobs-mcp)](https://www.npmjs.com/package/az-jobs-mcp)
[![CI](https://github.com/elshanx/az-jobs-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/elshanx/az-jobs-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

MCP server for job boards in Azerbaijan. Ask Claude, Codex, Gemini CLI, Cursor, Copilot or any MCP app to find jobs, internships, trainings and companies on [jobsearch.az](https://jobsearch.az) and [Glorri](https://jobs.glorri.az).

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

MCP works with the app, not with the model. Any app that can start a local (stdio) MCP server can use this server, with any model it runs: Claude, GPT and Codex models, Gemini, Llama, Qwen, DeepSeek, Mistral, or a local model through Ollama or LM Studio.

Most apps take the same JSON:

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

### Supported apps

| App                                                     | Made by           | Models                         | How to add                     |
| ------------------------------------------------------- | ----------------- | ------------------------------ | ------------------------------ |
| Claude Code                                             | Anthropic         | Claude                         | [command](#claude-code)        |
| Claude Desktop                                          | Anthropic         | Claude                         | [JSON](#json-config-apps)      |
| Codex CLI and Codex IDE extension                       | OpenAI            | GPT and Codex models           | [command or TOML](#codex)      |
| Gemini CLI                                              | Google            | Gemini                         | [JSON](#gemini-cli)            |
| GitHub Copilot in VS Code                               | Microsoft, GitHub | GPT, Claude, Gemini and others | [command or JSON](#vs-code)    |
| GitHub Copilot CLI                                      | GitHub            | GPT, Claude, Gemini and others | [command](#github-copilot-cli) |
| Cursor                                                  | Anysphere         | GPT, Claude, Gemini and others | [JSON](#json-config-apps)      |
| Windsurf                                                | Cognition         | GPT, Claude, Gemini and others | [JSON](#json-config-apps)      |
| Zed                                                     | Zed Industries    | Any                            | [JSON](#zed)                   |
| JetBrains AI Assistant (IntelliJ, PyCharm, WebStorm...) | JetBrains         | Any                            | [JSON](#json-config-apps)      |
| Kiro                                                    | AWS               | Claude and others              | [JSON](#json-config-apps)      |
| Amazon Q Developer CLI                                  | AWS               | Claude                         | [JSON](#json-config-apps)      |
| Cline                                                   | Cline             | Any, local models too          | [JSON](#json-config-apps)      |
| Roo Code                                                | Roo Code          | Any, local models too          | [JSON](#json-config-apps)      |
| Continue                                                | Continue          | Any, local models too          | [YAML](#continue)              |
| opencode                                                | SST               | Any, local models too          | [JSON](#opencode)              |
| Goose                                                   | Block             | Any, local models too          | [YAML](#goose)                 |
| LM Studio                                               | LM Studio         | Local models                   | [JSON](#json-config-apps)      |
| Warp                                                    | Warp              | GPT, Claude, Gemini            | [JSON](#json-config-apps)      |

**Not supported yet:** ChatGPT, claude.ai, the Gemini app, Microsoft Copilot and other web chat apps. They only connect to remote MCP servers on a public URL, and this server runs on your computer. [Open an issue](https://github.com/elshanx/az-jobs-mcp/issues/new/choose) if you want a hosted version.

**Agent frameworks** that start stdio servers also work: Claude Agent SDK, OpenAI Agents SDK, Google ADK, LangChain and LangGraph (`langchain-mcp-adapters`), and the Vercel AI SDK. Start the server with `npx -y az-jobs-mcp`.

### Claude Code

```bash
claude mcp add az-jobs -- npx -y az-jobs-mcp
```

### Codex

```bash
codex mcp add az-jobs -- npx -y az-jobs-mcp
```

Or add this to `~/.codex/config.toml`:

```toml
[mcp_servers.az-jobs]
command = "npx"
args = ["-y", "az-jobs-mcp"]
```

The Codex IDE extension reads the same file.

### Gemini CLI

Add the `mcpServers` JSON above to `~/.gemini/settings.json`.

### VS Code

```bash
code --add-mcp '{"name":"az-jobs","command":"npx","args":["-y","az-jobs-mcp"]}'
```

Or add this to `.vscode/mcp.json`. VS Code uses `servers`, not `mcpServers`:

```json
{
  "servers": {
    "az-jobs": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "az-jobs-mcp"]
    }
  }
}
```

### GitHub Copilot CLI

Run `/mcp add` in `copilot`, then enter `npx -y az-jobs-mcp` as the command.

### Zed

Add this to the Zed settings file (`zed: open settings file`):

```json
{
  "context_servers": {
    "az-jobs": {
      "command": "npx",
      "args": ["-y", "az-jobs-mcp"]
    }
  }
}
```

### Continue

Add this to `config.yaml`:

```yaml
mcpServers:
  - name: az-jobs
    type: stdio
    command: npx
    args: ['-y', 'az-jobs-mcp']
```

### opencode

Add this to `opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "az-jobs": {
        "type": "local",
        "command": ["npx", "-y", "az-jobs-mcp"]
      }
    }
  }
}
```

### Goose

Add this to `~/.config/goose/config.yaml`:

```yaml
extensions:
  az-jobs:
    name: az-jobs
    type: stdio
    cmd: npx
    args: ['-y', 'az-jobs-mcp']
    enabled: true
    timeout: 300
```

### JSON config apps

Add the `mcpServers` JSON above to this file:

| App                    | File                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------- |
| Claude Desktop         | Settings → Developer → Edit Config (`claude_desktop_config.json`)                   |
| Cursor                 | `~/.cursor/mcp.json`                                                                |
| Windsurf               | `~/.codeium/windsurf/mcp_config.json`                                               |
| JetBrains AI Assistant | Settings → Tools → AI Assistant → Model Context Protocol → Add, then paste the JSON |
| Kiro                   | `~/.kiro/settings/mcp.json`                                                         |
| Amazon Q Developer CLI | `~/.aws/amazonq/mcp.json`                                                           |
| Cline                  | MCP Servers → Configure → `cline_mcp_settings.json`                                 |
| Roo Code               | MCP Servers → Edit Global MCP (`mcp_settings.json`)                                 |
| LM Studio              | Program → Install → Edit `mcp.json`                                                 |
| Warp                   | Settings → AI → MCP Servers → Add, then paste the JSON                              |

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
