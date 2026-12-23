import { readJobPosting } from '../job-posting.ts';
import { AGENT, htmlToText, httpError, request, unreadable, type Lang } from '../shared.ts';

const SITE = 'https://staffy.az';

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

function pageText(html: string, url: string) {
  const start = html.indexOf('<h1 id="job-title"');
  const end = html.indexOf('<section aria-labelledby="similar-title"', start);
  if (start < 0 || end < 0) throw new Error('staffy.az changed its job page layout');
  const text = html.slice(start, end).replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, '');
  const title = htmlToText(text.slice(0, text.indexOf('</h1>')));
  return { title, details: htmlToText(text), url };
}

export const jobDetail = (html: string, url: string) => readJobPosting(html) ?? pageText(html, url);

async function getPage(path: string): Promise<string> {
  const res = await request(`${SITE}${path}`, { 'User-Agent': AGENT });
  if (res.status === 404) throw new Error('staffy.az has no page for this city or job');
  if (!res.ok) throw httpError('staffy.az', res.status);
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
