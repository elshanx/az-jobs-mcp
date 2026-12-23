import { deepStrictEqual, strictEqual, throws } from 'node:assert';
import { describe, test } from 'node:test';
import { jobDetail, jobList, listPath } from './api.ts';

const card = (salary: string) =>
  '<article class="a"><h3 class="b"><a href="/en/job/tur-manager-WwVIO0" class="c">Tur manager</a></h3>' +
  '<p class="d">Sis &amp; Co</p><div><span class="inline-flex h-6">New</span><span class="rounded-xs bg">Baku</span></div>' +
  `<p class="e">${salary}</p><p class="f">Today · Deadline January 22, 2027</p></article>`;

const form = '<form id="list-form"></form>';
const paid =
  form +
  card(
    '600–800 ₼<!-- --> <span class="g">/mo</span><span class="h"><span></span> <span class="sr-only">Low</span></span>',
  );
const next = '<a href="/en/jobs/technology?page=2">2</a>';

describe('listPath', () => {
  test('puts the category before the city', () => {
    strictEqual(listPath({ lang: 'en', category: 'technology', city: 'baku' }), '/en/jobs/technology/baku');
  });

  test('uses no language prefix for Azerbaijani', () => {
    strictEqual(listPath({ lang: 'az' }), '/jobs');
  });
});

describe('jobList', () => {
  test('maps a card to the tool output', () => {
    deepStrictEqual(jobList(paid, { lang: 'en' }).jobs[0], {
      title: 'Tur manager',
      slug: 'tur-manager-WwVIO0',
      company: 'Sis & Co',
      salary: '600–800 ₼ /mo',
      tags: ['New', 'Baku'],
      dates: 'Today · Deadline January 22, 2027',
      url: 'https://staffy.az/en/job/tur-manager-WwVIO0',
    });
  });

  test('keeps a salary that has no amount', () => {
    strictEqual(jobList(form + card('Salary negotiable'), { lang: 'en' }).jobs[0]?.salary, 'Salary negotiable');
  });

  test('gives the next page when the page links to it', () => {
    strictEqual(jobList(paid + next, { lang: 'en', category: 'technology' }).next_page, 2);
  });

  test('gives no next page on the last page', () => {
    strictEqual(jobList(paid, { lang: 'en' }).next_page, null);
  });

  test('gives no jobs past the last page, where the site shows page 1 again', () => {
    deepStrictEqual(jobList(paid + next, { lang: 'en', category: 'technology', page: 9 }), {
      jobs: [],
      next_page: null,
    });
  });

  test('rejects a page that is not a job list instead of reporting no jobs', () => {
    throws(() => jobList('<h1>Maintenance</h1>', { lang: 'en' }), /does not mean there are no jobs/);
  });

  test('fails clearly when a card has no job link', () => {
    throws(() => jobList(form + '<article><h3>x</h3></article>', { lang: 'en' }), /changed its job list layout/);
  });
});

describe('jobDetail', () => {
  const posting = {
    '@type': 'JobPosting',
    title: 'Freelancer',
    description: '<ol><li>Flexible hours</li></ol>',
    datePosted: '2026-12-23T04:00:00+04:00',
    validThrough: '2027-01-22T14:48:48+04:00',
    hiringOrganization: { name: 'Dr Turka' },
    jobLocation: [{ address: { addressLocality: 'Bakı' } }],
    baseSalary: { currency: 'AZN', value: { minValue: 700, maxValue: 2000, unitText: 'MONTH' } },
    url: 'https://staffy.az/job/freelancer-7pFnbb',
  };
  const page = (data: object) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

  test('reads the job from the structured data', () => {
    deepStrictEqual(jobDetail(page({ '@type': 'BreadcrumbList' }) + page(posting), 'u'), {
      title: 'Freelancer',
      company: 'Dr Turka',
      locations: ['Bakı'],
      salary: { min: 700, max: 2000, currency: 'AZN', per: 'month' },
      posted: '2026-12-23',
      deadline: '2027-01-22',
      description: '- Flexible hours',
      url: 'https://staffy.az/job/freelancer-7pFnbb',
    });
  });

  test('reports a missing salary as null', () => {
    const detail = jobDetail(page({ ...posting, baseSalary: undefined }), 'u');

    strictEqual('salary' in detail && detail.salary, null);
  });

  test('reads the page text when a job has no structured data', () => {
    const html =
      '<h1 id="job-title">Tur manager</h1><p>600 ₼</p><section aria-labelledby="similar-title">Other job</section>';

    deepStrictEqual(jobDetail(html, 'u'), { title: 'Tur manager', details: 'Tur manager\n600 ₼', url: 'u' });
  });

  test('fails clearly when the page has no job', () => {
    throws(() => jobDetail('<h1>x</h1>', 'u'), /changed its job page layout/);
  });
});
