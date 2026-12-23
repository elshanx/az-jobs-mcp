import { deepStrictEqual, throws } from 'node:assert';
import { describe, test } from 'node:test';
import { jobDetail, jobPage } from './api.ts';
import type { Listing } from './listings.ts';

const posting = JSON.stringify({
  '@type': 'JobPosting',
  title: 'GRC Intern',
  description: '<p>Conducting IT audits</p>',
  datePosted: '2026-12-23T13:07:40.000Z',
  hiringOrganization: { name: 'Deloitte' },
  jobLocation: [{ address: { addressLocality: 'Bakı' } }],
  url: 'https://smartjob.az/vakansiyalar/grc-intern-my05dzim',
});
const data = `<script type="application/ld+json">${posting}</script>`;
const share = '<a href="https://www.facebook.com/sharer" target="_blank"><span>Facebook</span></a>';
const apply =
  '<a class="b" href="https://example.com/apply?jobId=2802&amp;company=x" target="_blank"><div><span> <!-- -->Müraciət üçün link</span></div></a>';
const terms =
  '<section><h2 class="t">İş şərtləri</h2><div><article><span>Əmək haqqı</span><strong>Razılaşma yolu ilə</strong></article><article><span>Təcrübə</span><strong>1 il</strong></article></div></section>';

describe('jobDetail', () => {
  test('reads the job, its conditions and the apply link', () => {
    deepStrictEqual(jobDetail(data + share + apply + terms), {
      title: 'GRC Intern',
      company: 'Deloitte',
      locations: ['Bakı'],
      salary: null,
      posted: '2026-12-23',
      deadline: null,
      description: 'Conducting IT audits',
      url: 'https://smartjob.az/vakansiyalar/grc-intern-my05dzim',
      conditions: { 'Əmək haqqı': 'Razılaşma yolu ilə', Təcrübə: '1 il' },
      apply_link: 'https://example.com/apply?jobId=2802&company=x',
    });
  });

  test('does not use a share link as the apply link', () => {
    deepStrictEqual(jobDetail(data + share).apply_link, null);
  });

  test('fails clearly when the page has no job, because the site answers 200', () => {
    throws(() => jobDetail('<h1>SmartJob.az</h1>'), /shows no job for this slug/);
  });
});

describe('jobPage', () => {
  const jobs = Array.from({ length: 45 }, (_, index) => ({ slug: String(index) }) as Listing);

  test('gives 20 jobs and the next offset', () => {
    const page = jobPage(jobs, 20);

    deepStrictEqual([page.total, page.jobs.length, page.jobs[0]?.slug, page.next_offset], [45, 20, '20', 40]);
  });

  test('gives no next offset on the last page', () => {
    deepStrictEqual(jobPage(jobs, 40).next_offset, null);
  });
});
