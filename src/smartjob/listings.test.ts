import { deepStrictEqual, strictEqual, throws } from 'node:assert';
import { describe, test } from 'node:test';
import { type Listing, listings, matching } from './listings.ts';

const link = (slug: string, updated: string) =>
  `<url><loc>https://smartjob.az/vakansiyalar/${slug}</loc><lastmod>${updated}T10:00:00.000Z</lastmod></url>`;
const item = (title: string, slug: string, description: string) =>
  `<item><title>${title}</title><link>https://smartjob.az/vakansiyalar/${slug}</link><description>${description}</description></item>`;

const sitemap = `<urlset>${link('satici-39039', '2026-12-20')}${link('kicik-net-developer-mxyfrli1', '2026-12-21')}${link('driver-specialist-my056vmd', '2026-12-19')}</urlset>`;
const feed = `<rss><channel><title>SmartJob.az</title>${item(
  'Driver &amp; Retention Specialist — Baltic Transline',
  'driver-specialist-my056vmd',
  'Baltic Transline. Bakı. 600 AZN-dən. Coordinate the driver&apos;s work.',
)}</channel></rss>`;

describe('listings', () => {
  test('puts feed jobs first with company, location and salary', () => {
    deepStrictEqual(listings(sitemap, feed)[0], {
      title: 'Driver & Retention Specialist',
      title_from_link: false,
      slug: 'driver-specialist-my056vmd',
      company: 'Baltic Transline',
      location: 'Bakı',
      salary: '600 AZN-dən',
      updated: '2026-12-19',
      url: 'https://smartjob.az/vakansiyalar/driver-specialist-my056vmd',
    });
  });

  test('makes a title from the link for older jobs, newest first', () => {
    deepStrictEqual(
      listings(sitemap, feed)
        .slice(1)
        .map((job) => [job.title, job.title_from_link, job.company]),
      [
        ['Kicik net developer', true, null],
        ['Satici', true, null],
      ],
    );
  });

  test('rejects a page that is not the sitemap or feed', () => {
    throws(() => listings('<h1>Maintenance</h1>', feed), /does not mean there are no jobs/);
    throws(() => listings(sitemap, ''), /does not mean there are no jobs/);
  });
});

describe('matching', () => {
  const job = (title: string, company: string | null = null) => ({ title, company }) as Listing;
  const jobs = [
    job('Bas muhasib'),
    job('Mühasibat uçotu', 'Italdizain'),
    job('IT menecer'),
    job('Satici', 'PASHA Bank'),
  ];
  const titles = (query: string) => matching(jobs, query).map((found) => found.title);

  test('finds a word with or without Azerbaijani letters', () => {
    deepStrictEqual(titles('MÜHASİB'), ['Bas muhasib', 'Mühasibat uçotu']);
  });

  test('matches a short word only as a whole word', () => {
    deepStrictEqual(titles('it'), ['IT menecer']);
  });

  test('needs every word, in any order', () => {
    deepStrictEqual(titles('muhasib baş'), ['Bas muhasib']);
  });

  test('finds a company', () => {
    deepStrictEqual(titles('pasha'), ['Satici']);
  });

  test('finds nothing for text without letters', () => {
    strictEqual(titles('🧨 !!').length, 0);
  });
});
