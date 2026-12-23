import { htmlToText, plain, unreadable } from '../shared.ts';

export const SITE = 'https://smartjob.az';

export interface Listing {
  title: string;
  title_from_link: boolean;
  slug: string;
  company: string | null;
  location: string | null;
  salary: string | null;
  updated: string;
  url: string;
}

const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? '';
const blocks = (xml: string, name: string) => xml.match(new RegExp(`<${name}>[\\s\\S]*?</${name}>`, 'g')) ?? [];
const slugOf = (link: string) => link.match(/\/vakansiyalar\/([\w-]+)$/)?.[1];

function fromFeed(item: string): [string, Partial<Listing>] {
  const heading = htmlToText(tag(item, 'title'));
  const split = heading.lastIndexOf(' — ');
  const company = split < 0 ? null : heading.slice(split + 3);
  const summary = htmlToText(tag(item, 'description'));
  const details = company && summary.startsWith(`${company}. `) ? summary.slice(company.length + 2).split('. ') : [];
  const [location = null, salary = null] = details;
  return [
    slugOf(tag(item, 'link')) ?? '',
    { title: split < 0 ? heading : heading.slice(0, split), title_from_link: false, company, location, salary },
  ];
}

function titleFromSlug(slug: string): string {
  const words = slug.replace(/-(m[a-z0-9]{7}|\d+)$/, '').replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function listings(sitemap: string, feed: string): Listing[] {
  const items = blocks(feed, 'item');
  const links = blocks(sitemap, 'url');
  if (!items.length || !links.length) throw new Error(unreadable('smartjob.az'));
  const known = new Map(items.map(fromFeed));
  return links
    .flatMap((link) => {
      const url = tag(link, 'loc');
      const slug = slugOf(url);
      if (!slug) return [];
      const unknown = {
        title: titleFromSlug(slug),
        title_from_link: true,
        company: null,
        location: null,
        salary: null,
      };
      return { ...unknown, ...known.get(slug), slug, updated: tag(link, 'lastmod').slice(0, 10), url };
    })
    .sort((a, b) => Number(known.has(b.slug)) - Number(known.has(a.slug)) || b.updated.localeCompare(a.updated));
}

const wordsOf = (text: string) => plain(text).match(/[\p{L}\p{N}]+/gu) ?? [];

export function matching(jobs: Listing[], query: string): Listing[] {
  const wanted = wordsOf(query);
  if (!wanted.length) return [];
  return jobs.filter((job) => {
    const words = wordsOf(`${job.title} ${job.company ?? ''}`);
    return wanted.every((want) => words.some((word) => (want.length > 3 ? word.startsWith(want) : word === want)));
  });
}
