import { htmlToText, request, unreadable, type Lang } from '../shared.ts';

const SITE = 'https://staffy.az';
const AGENT = 'az-jobs-mcp (+https://github.com/elshanx/az-jobs-mcp)';

export const CATEGORIES = [
  'administrative-customersupport',
  'architecture-engineering',
  'cleaning-groundsmaintenance',
  'construction-extraction',
  'education-instruction',
  'finance-accounting',
  'food-beverage',
  'healthcare',
  'legal',
  'manufacturing-utilities',
  'marketing',
  'media-arts-design',
  'other',
  'protective-security',
  'sales-retail',
  'technology',
  'transportation',
] as const;

export interface SearchParams {
  category?: (typeof CATEGORIES)[number];
  city?: string;
  page?: number;
  lang: Lang;
}

const prefix = (lang: Lang) => (lang === 'az' ? '' : `/${lang}`);

export const listPath = ({ category, city, lang }: SearchParams) =>
  [`${prefix(lang)}/jobs`, category, city].filter(Boolean).join('/');

const matches = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((m) => htmlToText(m[1] ?? ''));

function card(article: string, lang: Lang) {
  const link = article.match(/<h3[^>]*><a href="[^"]*\/job\/([\w-]+)"[^>]*>([\s\S]*?)<\/a><\/h3>/);
  if (!link) throw new Error('staffy.az changed its job list layout');
  const [, slug = '', title = ''] = link;
  const paragraphs = [...article.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1] ?? '');
  const company = article.match(/<\/h3><p[^>]*>([\s\S]*?)<\/p>/)?.[1];
  const [amount = '', unit = ''] = (paragraphs.at(-2) ?? '').replaceAll('<!-- -->', '').split(/<span[^>]*>/);
  return {
    title: htmlToText(title),
    slug,
    company: company ? htmlToText(company) : null,
    salary: htmlToText(`${amount}${unit.split('</span>')[0]}`),
    tags: matches(article, /<span class="(?:inline-flex|rounded-xs)[^"]*">([^<]*)<\/span>/g),
    dates: htmlToText(paragraphs.at(-1) ?? ''),
    url: `${SITE}${prefix(lang)}/job/${slug}`,
  };
}

export function jobList(html: string, params: SearchParams) {
  if (!html.includes('id="list-form"')) throw new Error(unreadable('staffy.az'));
  const page = params.page ?? 1;
  const path = listPath(params);
  const pastTheEnd = page > 1 && !html.includes(`${SITE}${path}?page=${page}"`);
  const articles = pastTheEnd ? [] : (html.match(/<article[\s\S]*?<\/article>/g) ?? []);
  return {
    jobs: articles.map((article) => card(article, params.lang)),
    next_page: !pastTheEnd && html.includes(`href="${path}?page=${page + 1}"`) ? page + 1 : null,
  };
}

interface JobPosting {
  '@type': string;
  title: string;
  description: string;
  datePosted: string;
  validThrough?: string;
  url: string;
  hiringOrganization?: { name: string };
  jobLocation?: { address: { addressLocality?: string } }[];
  baseSalary?: { currency: string; value: { value?: number; minValue?: number; maxValue?: number; unitText: string } };
}

function pageText(html: string, url: string) {
  const start = html.indexOf('<h1 id="job-title"');
  const end = html.indexOf('<section aria-labelledby="similar-title"', start);
  if (start < 0 || end < 0) throw new Error('staffy.az changed its job page layout');
  const text = html.slice(start, end).replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '');
  const title = htmlToText(text.slice(0, text.indexOf('</h1>')));
  return { title, details: htmlToText(text), url };
}

export function jobDetail(html: string, url: string) {
  const job = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1] ?? '') as JobPosting)
    .find((data) => data['@type'] === 'JobPosting');
  if (!job) return pageText(html, url);
  const salary = job.baseSalary;
  return {
    title: job.title,
    company: job.hiringOrganization?.name ?? null,
    locations: (job.jobLocation ?? []).flatMap((place) => place.address.addressLocality ?? []),
    salary: salary
      ? {
          min: salary.value.minValue ?? salary.value.value ?? null,
          max: salary.value.maxValue ?? salary.value.value ?? null,
          currency: salary.currency,
          per: salary.value.unitText.toLowerCase(),
        }
      : null,
    posted: job.datePosted.slice(0, 10),
    deadline: job.validThrough?.slice(0, 10) ?? null,
    description: htmlToText(job.description),
    url: job.url,
  };
}

async function getPage(path: string): Promise<string> {
  const res = await request(`${SITE}${path}`, { 'User-Agent': AGENT });
  if (res.status === 404) throw new Error('staffy.az has no page for this city or job');
  if (!res.ok) throw new Error(`staffy.az returned HTTP ${res.status}`);
  return res.text();
}

export async function searchJobs(params: SearchParams) {
  const query = params.page && params.page > 1 ? `?page=${params.page}` : '';
  return jobList(await getPage(`${listPath(params)}${query}`), params);
}

export async function getJob(slug: string, lang: Lang) {
  const path = `${prefix(lang)}/job/${encodeURIComponent(slug)}`;
  return jobDetail(await getPage(path), `${SITE}${path}`);
}
