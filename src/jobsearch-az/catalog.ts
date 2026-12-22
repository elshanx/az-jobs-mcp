import { htmlToText } from '../shared.ts';
import { getData, nonEmpty, SITE, type Lang, type Paged } from './client.ts';
import { jobPage, type JobItem } from './jobs.ts';

interface Option {
  id: number;
  title: string;
}

type FilterKey = 'job_types' | 'position_levels' | 'posted_dates' | 'salary_ranges' | 'vacancy_sorts';

interface TreeNode extends Option {
  vacancy_count: number;
  company_count: number;
  children?: TreeNode[];
}

interface CompanyItem extends Option {
  slug: string;
  vacancy_count: number;
  industries: Option[];
}

interface CompanyDetail extends Option {
  vacancy_count: number;
  industry: Option[];
  description: string | null;
  address: string | null;
  web: { url: string; title: string }[] | null;
  phone: string[] | null;
  email: string | null;
}

const options = (list: Option[] = []) => list.map(({ id, title }) => ({ id, title }));

export async function listFilters(lang: Lang) {
  const [filters, regions] = await Promise.all([
    getData<Record<FilterKey, Option[]>>('vacancy-filters', lang),
    getData<(Option & { vacancy_count: number })[]>('regions', lang),
  ]);
  return {
    regions: regions.map(({ id, title, vacancy_count }) => ({ id, title, jobs: vacancy_count })),
    job_types: options(filters.job_types),
    position_levels: options(filters.position_levels),
    posted_within: options(filters.posted_dates),
    salary_ranges: options(filters.salary_ranges),
    sort: options(filters.vacancy_sorts),
  };
}

const toTree = ({ id, title, vacancy_count, company_count, children = [] }: TreeNode) => ({
  id,
  title,
  jobs: vacancy_count,
  companies: company_count,
  children: children.map((child) => ({ id: child.id, title: child.title, jobs: child.vacancy_count })),
});

export const listTree = async (kind: 'categories' | 'industries', lang: Lang) =>
  (await getData<TreeNode[]>(kind, lang)).map(toTree);

export async function searchCompanies(lang: Lang, query?: string, page?: number) {
  const { items, pagination } = await getData<Paged<CompanyItem>>('companies', lang, { search: query?.trim(), page });
  return {
    companies: items.map((company) => ({
      id: company.id,
      name: company.title,
      slug: company.slug,
      open_jobs: company.vacancy_count,
      industries: company.industries.map((industry) => industry.title),
      url: `${SITE}/companies/${company.slug}`,
    })),
    next_page: pagination.next_page,
  };
}

export const companyProfile = (company: CompanyDetail, slug: string) => ({
  id: company.id,
  name: company.title,
  open_jobs: company.vacancy_count,
  industries: company.industry.map((industry) => industry.title),
  about: htmlToText(company.description ?? ''),
  address: company.address,
  phones: nonEmpty(company.phone ?? []),
  emails: nonEmpty([company.email]),
  websites: nonEmpty(company.web?.map((site) => site.url)),
  url: `${SITE}/companies/${slug}`,
});

export async function getCompany(slug: string, lang: Lang, page?: number) {
  const company = await getData<CompanyDetail>(`companies/${encodeURIComponent(slug)}`, lang);
  const jobs = await getData<Paged<JobItem>>('vacancies', lang, { company_id: company.id, page });
  return { ...companyProfile(company, slug), ...jobPage(jobs) };
}
