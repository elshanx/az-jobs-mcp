import { withRelated } from '../related.ts';
import { onlyStack } from '../stack-search.ts';
import { findStack } from '../stack.ts';
import { htmlToText } from '../shared.ts';
import { getData, SITE, type Lang, type Paged, type Query } from './client.ts';

export const LISTING_TYPES = { job: 1, internship: 2, scholarship: 3, tender: 4, training: 5 } as const;

export type ListingType = keyof typeof LISTING_TYPES;

export interface SearchParams {
  lang: Lang;
  query?: string;
  type?: ListingType;
  region?: number;
  category?: number;
  subcategory?: number;
  industry?: number;
  sub_industry?: number;
  company?: number;
  job_type?: number;
  position_level?: number;
  posted_within?: number;
  salary_range?: number;
  sort?: number;
  page?: number;
}

export interface JobItem {
  id: number;
  title: string;
  slug: string;
  hide_company: boolean;
  company: { title: string };
  salary: number | null;
  start_date: string;
  is_vip: boolean;
  view_count: number;
}

export interface JobDetail extends JobItem {
  description: string | null;
  category: { title: string } | null;
  link: string | null;
  email: string | null;
  phone: string | null;
  end_date: string | null;
}

export const summarizeJob = (job: JobItem) => ({
  id: job.id,
  title: job.title,
  slug: job.slug,
  company: job.hide_company ? null : job.company.title,
  salary: job.salary || null,
  posted: job.start_date,
  vip: job.is_vip,
  views: job.view_count,
  url: `${SITE}/vacancies/${job.slug}`,
});

export const jobPage = ({ items, pagination }: Paged<JobItem>) => ({
  jobs: items.map(summarizeJob),
  next_page: pagination.next_page,
});

export const searchQuery = (params: SearchParams): Query => ({
  search: params.query?.trim(),
  ad_type_id: params.type && LISTING_TYPES[params.type],
  region_id: params.region,
  parent_category_id: params.category,
  child_category_id: params.subcategory,
  parent_industry_id: params.industry,
  industry_id: params.sub_industry,
  company_id: params.company,
  job_type_id: params.job_type,
  position_level_id: params.position_level,
  posted_date_id: params.posted_within,
  salary_range_id: params.salary_range,
  vacancy_sort_id: params.sort,
  page: params.page,
});

const search = async (params: SearchParams) =>
  jobPage(await getData<Paged<JobItem>>('vacancies', params.lang, searchQuery(params)));

export async function searchJobs(params: SearchParams) {
  const page = await search(params);
  if (!params.query?.trim()) return page;
  const firstPage = (params.page ?? 1) === 1;
  const searchFor = async (query: string) => (await search({ ...params, query })).jobs;
  const stack = findStack(params.query);
  if (stack) {
    const read = async (job: { slug: string }) => (await getJob(job.slug, params.lang)).description;
    return onlyStack(page, stack, firstPage, { search: searchFor, read, titlesOnly: false });
  }
  return firstPage ? withRelated(page, params.query, searchFor) : page;
}

export const jobDetail = ({ vacancy, similar_vacancies }: { vacancy: JobDetail; similar_vacancies: JobItem[] }) => ({
  ...summarizeJob(vacancy),
  category: vacancy.category?.title ?? null,
  deadline: vacancy.end_date,
  apply_link: vacancy.link,
  email: vacancy.email,
  phone: vacancy.phone,
  description: htmlToText(vacancy.description ?? ''),
  similar_jobs: similar_vacancies.map(summarizeJob),
});

export const getJob = async (slug: string, lang: Lang) =>
  jobDetail(
    await getData<{ vacancy: JobDetail; similar_vacancies: JobItem[] }>(`vacancies/${encodeURIComponent(slug)}`, lang),
  );
