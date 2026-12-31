import { expect, test } from 'vitest';
import type { Job } from '@/common/jobs/slim';
import { cityClaims, isInLanguage, linesWithoutLink, salaryClaims } from './claims';

const paid: Job = {
  title: 'Satıcı',
  company: 'Acme',
  salary: '1 200 ₼',
  slug: 'a',
  url: 'https://jobsearch.az/vacancies/a',
};
const unpaid: Job = { title: 'React Developer', company: 'Devers', slug: 'b', url: 'https://jobsearch.az/vacancies/b' };
const jobs = [paid, unpaid];

test.each([
  [`- [Satıcı](${paid.url}): 1,200 ₼`, 0],
  [`- [Satıcı](${paid.url}): 1 500 ₼`, 1],
  [`- [React Developer](${unpaid.url}): shows salary`, 1],
  [`- [React Developer](${unpaid.url}): salary not shown`, 0],
  [`- [React Developer](${unpaid.url}): maaş göstərilməyib`, 0],
  [`- [React Developer](${unpaid.url}): зарплата не указана`, 0],
])('salary claim in %s: %i wrong', (line, wrong) => {
  expect(salaryClaims(line, jobs)).toHaveLength(wrong);
});

test.each([
  ['[React Developer – Devers] – senior role', 1],
  ['Satıcı – Acme – 1 200 ₼', 1],
  [`- [Satıcı](${paid.url}), Acme`, 0],
  ['Both jobs are for a React Developer.', 0],
])('jobs without a link in %s: %i', (line, count) => {
  expect(linesWithoutLink(line, jobs)).toHaveLength(count);
});

test('catches a city the site does not confirm', () => {
  expect(cityClaims(`- [Satıcı](${paid.url}), Acme: Xırdalan`, [paid])).toHaveLength(1);
  expect(cityClaims(`- [Satıcı](${paid.url}), Acme: city not confirmed`, [paid])).toEqual([]);
});

test.each([
  ['Devers: maaş göstərilməyib', true],
  ['İki vakansiya tapdım. Devers: not shown', false],
  ['Two jobs found.', false],
])('%s is fully in Azerbaijani: %s', (text, expected) => {
  expect(isInLanguage(text, /[əğış]/i)).toBe(expected);
});
