import { deepStrictEqual, strictEqual } from 'node:assert';
import { describe, test } from 'node:test';
import { htmlToText } from '../shared.ts';
import { jobDetail, jobPage, type JobDetail, type JobItem, LISTING_TYPES, searchQuery, summarizeJob } from './jobs.ts';

const sent = (query: object) => Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined));

const job = (overrides: Partial<JobItem> = {}): JobItem => ({
  id: 1314,
  title: 'Junior React Native Developer',
  slug: 'devers-junior-react-native-developer-1314',
  hide_company: false,
  company: { title: 'Devers' },
  salary: 1500,
  start_date: '1 dec',
  is_vip: false,
  view_count: 396,
  ...overrides,
});

describe('searchQuery', () => {
  test('sends nothing when no filter is given', () => {
    deepStrictEqual(sent(searchQuery({ lang: 'en' })), {});
  });

  test('maps every filter to its API param', () => {
    const query = searchQuery({
      lang: 'en',
      query: 'react',
      type: 'job',
      region: 1,
      category: 2,
      subcategory: 3,
      industry: 4,
      sub_industry: 5,
      company: 6,
      job_type: 7,
      position_level: 8,
      posted_within: 9,
      salary_range: 10,
      sort: 11,
      page: 12,
    });

    deepStrictEqual(sent(query), {
      search: 'react',
      ad_type_id: 1,
      region_id: 1,
      parent_category_id: 2,
      child_category_id: 3,
      parent_industry_id: 4,
      industry_id: 5,
      company_id: 6,
      job_type_id: 7,
      position_level_id: 8,
      posted_date_id: 9,
      salary_range_id: 10,
      vacancy_sort_id: 11,
      page: 12,
    });
  });

  test('trims the search text', () => {
    strictEqual(searchQuery({ lang: 'en', query: '  react native  ' }).search, 'react native');
  });

  for (const [type, id] of Object.entries(LISTING_TYPES)) {
    test(`maps listing type ${type} to ad_type_id ${id}`, () => {
      strictEqual(searchQuery({ lang: 'en', type: type as keyof typeof LISTING_TYPES }).ad_type_id, id);
    });
  }
});

describe('summarizeJob', () => {
  test('keeps the fields a user needs and builds the public URL', () => {
    deepStrictEqual(summarizeJob(job()), {
      id: 1314,
      title: 'Junior React Native Developer',
      slug: 'devers-junior-react-native-developer-1314',
      company: 'Devers',
      salary: 1500,
      posted: '1 dec',
      vip: false,
      views: 396,
      url: 'https://jobsearch.az/vacancies/devers-junior-react-native-developer-1314',
    });
  });

  test('hides the company when the employer hides it', () => {
    strictEqual(summarizeJob(job({ hide_company: true })).company, null);
  });

  test('reports a zero salary as no salary', () => {
    strictEqual(summarizeJob(job({ salary: 0 })).salary, null);
    strictEqual(summarizeJob(job({ salary: null })).salary, null);
  });
});

describe('jobPage', () => {
  test('summarizes every job and passes next_page through', () => {
    const page = jobPage({ items: [job(), job({ id: 2 })], pagination: { current_page: 1, next_page: 2 } });

    deepStrictEqual(
      page.jobs.map((item) => item.id),
      [1314, 2],
    );
    strictEqual(page.next_page, 2);
  });

  test('returns null next_page on the last page', () => {
    strictEqual(jobPage({ items: [], pagination: { current_page: 3, next_page: null } }).next_page, null);
  });
});

describe('jobDetail', () => {
  const vacancy: JobDetail = {
    ...job(),
    description: '<p>Build apps</p><ul><li>React Native</li></ul>',
    category: { title: 'IT' },
    link: 'https://devers.az/apply',
    email: 'hr@devers.az',
    phone: null,
    end_date: '2026-12-31',
  };

  test('adds description as text, contacts, deadline and similar jobs', () => {
    const detail = jobDetail({ vacancy, similar_vacancies: [job({ id: 7 })] });

    strictEqual(detail.description, 'Build apps\n- React Native');
    strictEqual(detail.category, 'IT');
    strictEqual(detail.deadline, '2026-12-31');
    strictEqual(detail.apply_link, 'https://devers.az/apply');
    strictEqual(detail.email, 'hr@devers.az');
    deepStrictEqual(
      detail.similar_jobs.map((item) => item.id),
      [7],
    );
  });

  test('handles a job with no description and no category', () => {
    const detail = jobDetail({ vacancy: { ...vacancy, description: null, category: null }, similar_vacancies: [] });

    strictEqual(detail.description, '');
    strictEqual(detail.category, null);
  });
});

describe('htmlToText', () => {
  test('keeps list structure and decodes entities', () => {
    strictEqual(
      htmlToText('<p><strong>Job&nbsp;Summary:</strong></p>\n<ul><li>React &amp; TS</li><li>Git</li></ul>'),
      'Job Summary:\n- React & TS\n- Git',
    );
  });

  test('turns line breaks and divs into new lines and drops empty lines', () => {
    strictEqual(htmlToText('<div>One</div><br><br/><div>Two</div>'), 'One\nTwo');
  });

  test('decodes quotes and angle brackets', () => {
    strictEqual(htmlToText('&quot;C&#39;s&quot; &lt;tag&gt; &#x27;x&#x27;'), `"C's" <tag> 'x'`);
  });

  test('returns an empty string for empty HTML', () => {
    strictEqual(htmlToText(''), '');
  });
});
