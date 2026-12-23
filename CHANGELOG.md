# Changelog

## 0.5.0 - 2026-12-23

- Add Staffy (`staffy.az`): `staffy_search_jobs` and `staffy_get_job`.
- Add SmartJob (`smartjob.az`): `smartjob_search_jobs` and `smartjob_get_job`.
- Stack searches (`frontend`, `backend`, `react`, `java`...) return only jobs of that stack.
- Other searches with fewer than 5 jobs also return `related` jobs found by the same words in Azerbaijani, English and Russian.
- Keep Glorri search results for 5 minutes, to send fewer requests.
- Lock `mcp-publisher` to one version in the release workflow and check its SHA-256 before it runs.
- Lock every GitHub Action to an exact commit.
- Reject unknown inputs instead of ignoring them.
- Report an error, not an empty list, when a site shows a page or answer that the server cannot read.
- Name the site in network and timeout errors, and say to wait when a site limits requests.
- Reject a Glorri page that has no job description.

## 0.4.3 - 2026-12-23

- Fix `jobsearch_az_get_company`, which failed for every company with a website.
- Stop a request after 15 seconds when a site does not answer.
- Accept common English city names in `glorri_search_jobs`, for example Baku and Ganja.
- Tell the assistant to copy slugs exactly, because jobsearch.az reads only the number at the end.

## 0.4.2 - 2026-12-22

- Fix `glorri_search_jobs` paging: `next_offset` now counts Pro ads, so jobs do not repeat and the last jobs are not lost.
- Say in the `glorri_search_jobs` query description that Glorri matches exact text in titles and company names.

## 0.4.1 - 2026-12-20

- Publish from GitHub Actions with npm trusted publishing.
- List the server in the official MCP Registry.
- Reject slugs that are not letters, digits, - or _.
- Fix `glorri_get_job` 404 errors: it now takes `company_slug` and `slug` from the search result.

## 0.4.0 - 2026-12-20

- Add Glorri (`jobs.glorri.az`): `glorri_search_jobs` and `glorri_get_job`.
- Rename the project to `az-jobs-mcp`. Every tool name now starts with its site, for example `jobsearch_az_search_jobs`.
- Publish to npm: run with `npx az-jobs-mcp`.

## 0.3.0 - 2026-12-20

- Move to the new jobsearch.az API after the site moved from Nuxt to Next.js.
- Add filters for position level, posted date, salary range, sort order and company.

## 0.2.0

- Add categories, industries, companies, regions, internship programs and trainings.

## 0.1.0

- First version: search and read jobsearch.az listings.
