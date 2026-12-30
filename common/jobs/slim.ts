import type { RawJob, RawListing, RawSearch } from './schemas';

export const MAX_JOBS = 8;
const MAX_DESCRIPTION = 1_500;

export interface Job {
  title: string;
  company?: string;
  city?: string;
  salary?: string;
  posted?: string;
  slug: string;
  url: string;
}

export interface SearchResult {
  jobs: Job[];
  more: boolean;
  filters?: string[];
  city_not_confirmed?: Job[];
}

export interface JobDetails extends Job {
  category?: string;
  deadline?: string;
  description: string;
}

const manat = (amount: number): string => `${amount.toLocaleString('en-US').replaceAll(',', ' ')} ₼`;

const slimListing = ({ title, company, salary, posted, slug, url }: RawListing, city?: string): Job => ({
  title,
  ...(company && { company }),
  ...(city && { city }),
  ...(salary && { salary: manat(salary) }),
  ...(posted && { posted }),
  slug,
  url,
});

export function slimSearch(raw: RawSearch, city?: string, limit = MAX_JOBS): SearchResult {
  const found = [...raw.jobs, ...(raw.related?.jobs ?? [])];
  return {
    jobs: found.slice(0, limit).map((job) => slimListing(job, city)),
    more: found.length > limit || raw.next_page !== null,
  };
}

export function withUnconfirmed(result: SearchResult, anywhere: SearchResult): SearchResult {
  const known = new Set(result.jobs.map(({ slug }) => slug));
  const others = anywhere.jobs.filter(({ slug }) => !known.has(slug)).slice(0, MAX_JOBS - result.jobs.length);
  return others.length ? { ...result, city_not_confirmed: others } : result;
}

export const withoutContacts = (text: string): string =>
  text
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email in the post]')
    .replace(/(?:\+|\b)\d(?:[\s().-]?\d){8,13}\b/g, '[phone in the post]');

export const slimJob = (raw: RawJob): JobDetails => ({
  ...slimListing(raw),
  ...(raw.category && { category: raw.category }),
  ...(raw.deadline && { deadline: raw.deadline }),
  description: withoutContacts(raw.description).slice(0, MAX_DESCRIPTION),
});
