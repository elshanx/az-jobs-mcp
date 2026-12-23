import { withRelated } from '../related.ts';
import { onlyStack } from '../stack-search.ts';
import { findStack } from '../stack.ts';
import { htmlToText, request, type Lang } from '../shared.ts';
import { findCityId } from './cities.ts';
import type { CATEGORIES, LEVELS, SORTS, TYPES } from './filters.ts';

const SITE = 'https://jobs.glorri.az';
const CITIES = 'https://api.glorri.az/common-service/v1/cities?country=AZ&limit=500';
const PAGE_SIZE = 18;

export interface SearchParams {
  query?: string;
  type?: (typeof TYPES)[number];
  category?: (typeof CATEGORIES)[number];
  level?: (typeof LEVELS)[number];
  city?: string;
  with_salary?: boolean;
  sort?: (typeof SORTS)[number];
  offset?: number;
  lang: Lang;
}

export interface Job {
  title: string;
  slug: string;
  postedDate: string;
  isRemote: boolean;
  jobFunction: string;
  careerLevel: string;
  location: string;
  type: string;
  isProAd: boolean;
  company: { slug: string; name: string };
}

const pagePath = (lang: Lang, path: string) => `${SITE}${lang === 'az' ? '' : `/${lang}`}${path}`;

async function getJson<T>(url: string | URL, lang: Lang): Promise<T> {
  const res = await request(url, { Accept: 'application/json', 'Accept-Language': lang });
  if (!res.ok) throw new Error(`glorri.az returned HTTP ${res.status}`);
  return (await res.json()) as T;
}

const cityLists = new Map<Lang, { id: string; name: string }[]>();

async function cityId(name: string, lang: Lang) {
  const cities = cityLists.get(lang) ?? (await getJson<{ id: string; name: string }[]>(CITIES, lang));
  const id = findCityId(cities, name);
  cityLists.set(lang, cities);
  return id;
}

export async function searchQuery(params: SearchParams): Promise<URLSearchParams> {
  const query = new URLSearchParams({ offset: String(params.offset ?? 0), limit: String(PAGE_SIZE) });
  if (params.query?.trim()) query.set('keyword', params.query.trim());
  if (params.type) query.append('types[]', params.type);
  if (params.category) query.append('jobFunctions[]', params.category);
  if (params.level) query.append('careerLevels[]', params.level);
  if (params.city) query.set('cityId', await cityId(params.city, params.lang));
  if (params.with_salary) query.set('salaried', 'true');
  if (params.sort) query.set('sort', params.sort);
  return query;
}

export function jobPage(entities: Job[], totalCount: number, offset: number, lang: Lang) {
  const jobs = entities.filter((job) => !job.isProAd);
  return {
    total: totalCount,
    jobs: jobs.map((job) => ({
      title: job.title,
      slug: job.slug,
      company_slug: job.company.slug,
      company: job.company.name,
      location: job.location,
      remote: job.isRemote,
      type: job.type,
      category: job.jobFunction,
      level: job.careerLevel || null,
      posted: job.postedDate.slice(0, 10),
      url: pagePath(lang, `/vacancies/${job.company.slug}/${job.slug}`),
    })),
    next_offset: entities.length < PAGE_SIZE ? null : offset + entities.length,
  };
}

interface Found {
  entities: Job[];
  totalCount: number;
}

const CACHE_MS = 5 * 60_000;
const recent = new Map<string, { at: number; found: Found }>();

async function search(params: SearchParams) {
  const url = `${SITE}/api/jobs/public?${await searchQuery(params)}`;
  const key = `${params.lang} ${url}`;
  const saved = recent.get(key);
  const fresh = saved && Date.now() - saved.at < CACHE_MS;
  const found = fresh ? saved.found : await getJson<Found>(url, params.lang);
  if (!fresh) recent.set(key, { at: Date.now(), found });
  const { entities, totalCount } = found;
  return jobPage(entities, totalCount, params.offset ?? 0, params.lang);
}

const jobTexts = new Map<string, string>();

async function readJob(company: string, slug: string, lang: Lang) {
  const text = jobTexts.get(slug) ?? (await getJob(company, slug, lang)).details;
  jobTexts.set(slug, text);
  return text;
}

export async function searchJobs(params: SearchParams) {
  const page = await search(params);
  if (!params.query?.trim()) return page;
  const searchFor = async (query: string) => (await search({ ...params, query })).jobs;
  const stack = findStack(params.query);
  if (stack) {
    const { total: _, ...rest } = page;
    const read = (job: { slug: string; company_slug: string }) => readJob(job.company_slug, job.slug, params.lang);
    return onlyStack(rest, stack, !params.offset, { search: searchFor, read, titlesOnly: true });
  }
  return params.offset ? page : withRelated(page, params.query, searchFor);
}

export function jobText(page: string): string {
  const html = page.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '');
  const start = html.indexOf('<h1');
  if (start < 0 || !html.includes('description-html')) throw new Error('glorri.az changed its job page layout');
  const end = html.indexOf('<div class="bg-tertiary', start);
  return htmlToText(html.slice(start, end < 0 ? undefined : end));
}

export async function getJob(company: string, slug: string, lang: Lang) {
  const url = pagePath(lang, `/vacancies/${encodeURIComponent(company)}/${encodeURIComponent(slug)}`);
  const res = await request(url, { 'Accept-Language': lang });
  if (!res.ok) throw new Error(`glorri.az returned HTTP ${res.status}`);
  return { url, details: jobText(await res.text()) };
}
