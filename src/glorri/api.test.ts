import { deepStrictEqual, strictEqual, throws } from 'node:assert';
import { describe, test } from 'node:test';
import { slug } from '../shared.ts';
import { findCityId, type Job, jobPage, jobText, searchQuery } from './api.ts';

const job = (overrides: Partial<Job> = {}): Job => ({
  title: 'Java backend developer (Senior)',
  slug: 'expressbank-java-backend-developer-senior-83952017',
  postedDate: '2026-12-18T09:15:00.000Z',
  isRemote: false,
  jobFunction: 'Software',
  careerLevel: 'Professional',
  location: 'Bakı, Azərbaycan',
  type: 'Full-time',
  isProAd: false,
  company: { slug: 'expressbank', name: 'Expressbank ASC' },
  ...overrides,
});

describe('searchQuery', () => {
  test('starts at offset 0 with a page of 18', async () => {
    strictEqual((await searchQuery({ lang: 'en' })).toString(), 'offset=0&limit=18');
  });

  test('maps filters to Glorri params', async () => {
    const query = await searchQuery({ lang: 'en', query: ' java ', type: 'intern', category: 'education', offset: 15 });

    strictEqual(query.toString(), 'offset=15&limit=18&keyword=java&types%5B%5D=intern&jobFunctions%5B%5D=education');
  });

  test('maps level, salary and sort', async () => {
    const query = await searchQuery({ lang: 'en', level: 'entry', with_salary: true, sort: '-date' });

    strictEqual(query.get('careerLevels[]'), 'entry');
    strictEqual(query.get('salaried'), 'true');
    strictEqual(query.get('sort'), '-date');
  });

  test('skips blank text and a false salary filter', async () => {
    const query = await searchQuery({ lang: 'en', query: '   ', with_salary: false });

    strictEqual(query.has('keyword'), false);
    strictEqual(query.has('salaried'), false);
  });
});

describe('findCityId', () => {
  const cities = [
    { id: 'baku-id', name: 'Bakı' },
    { id: 'ganja-id', name: 'Gəncə' },
  ];

  test('finds a city by its Azerbaijani name', () => {
    strictEqual(findCityId(cities, 'Gəncə'), 'ganja-id');
  });

  test('ignores case and spaces around the name', () => {
    strictEqual(findCityId(cities, '  BAKI '), 'baku-id');
  });

  test('lists the known cities when the name is unknown', () => {
    throws(() => findCityId(cities, 'Paris'), /Unknown city "Paris"\. Known: Bakı, Gəncə/);
  });
});

describe('jobPage', () => {
  test('leaves out paid Pro ads', () => {
    const page = jobPage([job({ isProAd: true, slug: 'ad' }), job()], 4, 0, 'en');

    deepStrictEqual(
      page.jobs.map((item) => item.slug),
      ['expressbank-java-backend-developer-senior-83952017'],
    );
  });

  test('maps a job to the tool output', () => {
    deepStrictEqual(jobPage([job()], 1, 0, 'en').jobs[0], {
      title: 'Java backend developer (Senior)',
      slug: 'expressbank-java-backend-developer-senior-83952017',
      company_slug: 'expressbank',
      company: 'Expressbank ASC',
      location: 'Bakı, Azərbaycan',
      remote: false,
      type: 'Full-time',
      category: 'Software',
      level: 'Professional',
      posted: '2026-12-18',
      url: 'https://jobs.glorri.az/en/vacancies/expressbank/expressbank-java-backend-developer-senior-83952017',
    });
  });

  test('reports an empty career level as null', () => {
    strictEqual(jobPage([job({ careerLevel: '' })], 1, 0, 'en').jobs[0]?.level, null);
  });

  test('uses no language prefix in Azerbaijani URLs', () => {
    strictEqual(jobPage([job()], 1, 0, 'az').jobs[0]?.url.startsWith('https://jobs.glorri.az/vacancies/'), true);
  });

  const fullPage = (ads: number) => Array.from({ length: 18 }, (_, index) => job({ isProAd: index < ads }));

  test('counts Pro ads in the next offset', () => {
    const page = jobPage(fullPage(3), 52, 0, 'en');

    strictEqual(page.jobs.length, 15);
    strictEqual(page.next_offset, 18);
  });

  test('continues past the total, which leaves out Pro ads', () => {
    strictEqual(jobPage(fullPage(0), 52, 36, 'en').next_offset, 54);
  });

  test('continues after a full page of Pro ads', () => {
    strictEqual(jobPage(fullPage(18), 50, 0, 'en').next_offset, 18);
  });

  test('gives no next offset on a short page', () => {
    strictEqual(jobPage([job()], 52, 54, 'en').next_offset, null);
  });

  test('gives no next offset when only Pro ads match', () => {
    strictEqual(jobPage([job({ isProAd: true })], 0, 0, 'en').next_offset, null);
  });

  test('gives no next offset on an empty page', () => {
    strictEqual(jobPage([], 36, 36, 'en').next_offset, null);
  });
});

describe('jobText', () => {
  const page = [
    '<html><head><script>var x = "<h1>fake</h1>";</script><style>h1{}</style></head><body>',
    '<nav>Menu</nav><h1>Anbar xidmət işçisi</h1><svg><path d="M5"/></svg>',
    '<h3>Təsvir</h3><div class="description-html"><p>Yükləri boşaltmaq</p><ul><li>Çeşidləmək</li></ul></div>',
    '<div class="bg-tertiary"><h3>Oxşar vakansiyalar</h3><p>Other job</p></div></body></html>',
  ].join('');

  test('keeps the job from the title to the similar jobs block', () => {
    strictEqual(jobText(page), 'Anbar xidmət işçisi\nTəsvir\nYükləri boşaltmaq\n- Çeşidləmək');
  });

  test('keeps the rest of the page when there is no similar jobs block', () => {
    strictEqual(jobText('<h1>Title</h1><p>Body</p>'), 'Title\nBody');
  });

  test('fails clearly when the page has no title', () => {
    throws(() => jobText('<p>Not found</p>'), /changed its job page layout/);
  });
});

describe('slug', () => {
  for (const good of ['pasha-bank-7', 'expressbank', 'a_b-1']) {
    test(`accepts ${good}`, () => {
      strictEqual(slug('x').safeParse(good).success, true);
    });
  }

  for (const bad of ['..', '../x', 'a/b', 'a?b=1', 'a b', '%2e%2e', '']) {
    test(`rejects "${bad}"`, () => {
      strictEqual(slug('x').safeParse(bad).success, false);
    });
  }
});
