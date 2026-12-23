import { withRelated } from '../related.ts';
import { htmlToText, request, type Lang } from '../shared.ts';
import { findCityId } from './cities.ts';

const SITE = 'https://jobs.glorri.az';
const CITIES = 'https://api.glorri.az/common-service/v1/cities?country=AZ&limit=500';
const PAGE_SIZE = 18;

export const TYPES = [
  'fullTime',
  'partTime',
  'intern',
  'freelancer',
  'shift',
  'permanent',
  'season',
  'tempora',
  'volunter',
  'commi',
  'scholar',
] as const;
export const CATEGORIES = [
  'science-technology-engineering',
  'finance-business-admin',
  'sales-customer-services',
  'marketing-pr',
  'logistics-transportation',
  'construction-real-estate',
  'design-arts-creative',
  'education',
  'healthcare-services',
  'industry-agriculture',
  'insu_and_lis',
  'legal-services',
  'restaurant-tourism-accomodation',
  'services',
  'social-services',
  'other-vacancies',
  'oother',
] as const;
export const LEVELS = [
  'student',
  'graduate',
  'entry',
  'mid',
  'prof',
  'supervisor',
  'associate',
  'executive',
  'seniorExecutive',
  'other',
] as const;
export const SORTS = ['-date', 'date', 'alphabet', '-alphabet'] as const;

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

async function search(params: SearchParams) {
  const url = new URL(`${SITE}/api/jobs/public?${await searchQuery(params)}`);
  const { entities, totalCount } = await getJson<{ entities: Job[]; totalCount: number }>(url, params.lang);
  return jobPage(entities, totalCount, params.offset ?? 0, params.lang);
}

export async function searchJobs(params: SearchParams) {
  const page = await search(params);
  if (!params.query?.trim() || params.offset) return page;
  return withRelated(page, params.query, async (query) => (await search({ ...params, query })).jobs);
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
