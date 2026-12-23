import { readJobPosting } from '../job-posting.ts';
import { withRelated } from '../related.ts';
import { AGENT, htmlToText, httpError, request } from '../shared.ts';
import { onlyStack } from '../stack-search.ts';
import { findStack } from '../stack.ts';
import { type Listing, listings, matching, SITE } from './listings.ts';

const PAGE_SIZE = 20;
const CACHE_MS = 5 * 60_000;
const NOTE =
  'smartjob.az gives company names only for its newest 100 jobs. Older jobs of a company can be missing from this result.';

export interface SearchParams {
  query?: string;
  offset?: number;
}

async function getText(path: string): Promise<string> {
  const res = await request(`${SITE}${path}`, { 'User-Agent': AGENT });
  if (!res.ok) throw httpError('smartjob.az', res.status);
  return res.text();
}

let saved: { at: number; jobs: Promise<Listing[]> } | null = null;

function allJobs(): Promise<Listing[]> {
  if (saved && Date.now() - saved.at < CACHE_MS) return saved.jobs;
  const jobs = Promise.all([getText('/sitemaps/jobs/1'), getText('/feeds/jobs.xml')]).then(([sitemap, feed]) =>
    listings(sitemap, feed),
  );
  const entry = { at: Date.now(), jobs };
  saved = entry;
  jobs.catch(() => {
    if (saved === entry) saved = null;
  });
  return jobs;
}

export function jobPage(found: Listing[], offset: number) {
  const end = offset + PAGE_SIZE;
  return { total: found.length, jobs: found.slice(offset, end), next_offset: end < found.length ? end : null };
}

export async function searchJobs({ query = '', offset = 0 }: SearchParams) {
  const all = await allJobs();
  if (!query.trim()) return jobPage(all, offset);
  const page = { ...jobPage(matching(all, query), offset), note: NOTE };
  const search = async (term: string) => matching(all, term).slice(0, PAGE_SIZE);
  const stack = findStack(query);
  if (stack) {
    const { total: _, note: __, ...rest } = page;
    const read = async (job: Listing) => (await getJob(job.slug)).description;
    return onlyStack(rest, stack, offset === 0, { search, read, titlesOnly: true });
  }
  return offset ? page : withRelated(page, query, search);
}

function conditions(html: string): Record<string, string> {
  const section = html.match(/<h2[^>]*>İş şərtləri<\/h2>([\s\S]*?)<\/section>/)?.[1] ?? '';
  const pairs = section.matchAll(/<span[^>]*>([^<]*)<\/span><strong[^>]*>([^<]*)<\/strong>/g);
  return Object.fromEntries([...pairs].map(([, name = '', value = '']) => [htmlToText(name), htmlToText(value)]));
}

export function jobDetail(html: string) {
  const job = readJobPosting(html);
  if (!job) {
    throw new Error('smartjob.az shows no job for this slug. The job may be closed, or the site may have changed.');
  }
  const body = html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '');
  const link = body.match(/<a [^>]*href="(https?:[^"]+)"[^>]*>(?:(?!<\/a>)[\s\S])*?Müraciət üçün link/)?.[1];
  return { ...job, conditions: conditions(body), apply_link: link ? htmlToText(link) : null };
}

export const getJob = async (slug: string) => jobDetail(await getText(`/vakansiyalar/${encodeURIComponent(slug)}`));
