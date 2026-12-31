import { callTool } from '@/common/mcp/callTool';
import { rawFilters, rawJob, rawSearch, type Filters } from './schemas';
import { slimJob, slimSearch, withUnconfirmed, type JobDetails, type SearchResult } from './slim';

const DAY = 24 * 60;
const FEW_JOBS = 4;
const FULL_PAGE = 100;

export interface SearchInput {
  query?: string;
  type?: 'job' | 'internship' | 'scholarship' | 'tender' | 'training';
  region?: number;
  job_type?: number;
  position_level?: number;
  posted_within?: number;
  salary_range?: number;
  sort?: number;
  page?: number;
}

export const getFilters = async (): Promise<Filters> =>
  rawFilters.parse(await callTool('jobsearch_az_list_filters', {}, DAY));

const FILTER_LISTS = {
  region: 'regions',
  job_type: 'job_types',
  position_level: 'position_levels',
  posted_within: 'posted_within',
  salary_range: 'salary_ranges',
  sort: 'sort',
} as const satisfies Partial<Record<keyof SearchInput, keyof Filters>>;

type FilterName = keyof typeof FILTER_LISTS;

async function filterTitles(input: SearchInput): Promise<Partial<Record<FilterName, string>>> {
  const used = (Object.keys(FILTER_LISTS) as FilterName[]).filter((name) => input[name]);
  if (!used.length) return {};
  const filters = await getFilters();
  const titleOf = (name: FilterName) => filters[FILTER_LISTS[name]].find(({ id }) => id === input[name])?.title;
  return Object.fromEntries(used.map((name) => [name, titleOf(name)]).filter(([, title]) => title));
}

const NOT_NARROWING = new Set(['region', 'type', 'sort', 'page']);

const isNarrow = (input: SearchInput): boolean =>
  Object.entries(input).some(([key, value]) => value && !NOT_NARROWING.has(key));

const search = async (input: SearchInput, limit?: number, city?: string): Promise<SearchResult> =>
  slimSearch(rawSearch.parse(await callTool('jobsearch_az_search_jobs', { ...input })), city, limit);

export async function searchJobs(input: SearchInput, limit?: number): Promise<SearchResult> {
  const titles = await filterTitles(input);
  const filters = Object.values(titles);
  const result = { ...(await search(input, limit, titles.region)), ...(filters.length && { filters }) };
  if (!input.region || (input.page ?? 1) > 1 || !isNarrow(input) || result.jobs.length >= FEW_JOBS) return result;
  return withUnconfirmed(result, await search({ ...input, region: undefined }));
}

export const listJobs = (input: SearchInput): Promise<SearchResult> => searchJobs(input, FULL_PAGE);

export const getJob = async (slug: string): Promise<JobDetails> =>
  slimJob(rawJob.parse(await callTool('jobsearch_az_get_job', { slug })));
