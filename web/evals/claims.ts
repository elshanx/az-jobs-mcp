import { linksIn } from '@/common/chat/links';
import type { Job } from '@/common/jobs/slim';

const BULLET = /^\s*(?:[-*]|\d+\.)\s/;
const SALARY_WORD = /salary|\bpay\b|maaş|зарплат|оклад|₼|manat|azn/i;
const NO_SALARY = /\bno\b|\bnot\b|without|yox|məyib|mayıb|mir\b|не указан|нет|без/i;
const AMOUNT = /(\d[\d\s,.]*)\s*(?:₼|manat|azn)/i;

const digits = (text: string): string => text.replace(/\D/g, '');
const includes = (line: string, part?: string): boolean => Boolean(part) && line.includes(String(part).toLowerCase());

const ENGLISH_PHRASE = /not (?:shown|confirmed)/i;

export const isInLanguage = (text: string, letters: RegExp): boolean =>
  letters.test(text) && !ENGLISH_PHRASE.test(text);

export const linesWithoutLink = (text: string, jobs: Job[]): string[] =>
  text
    .split('\n')
    .filter((line) => !linksIn(line).length)
    .filter((line) => {
      const lower = line.toLowerCase();
      const namesJob = jobs.some(({ title, company }) => includes(lower, title.trim()) && includes(lower, company));
      return namesJob || (jobs.length > 0 && BULLET.test(line));
    });

export function salaryClaims(text: string, jobs: Job[]): string[] {
  const byUrl = new Map(jobs.map((job) => [job.url, job]));
  return text.split('\n').filter((line) => {
    const job = byUrl.get(linksIn(line)[0] ?? '');
    if (!job || !SALARY_WORD.test(line)) return false;
    if (!job.salary) return !NO_SALARY.test(line);
    const amount = line.match(AMOUNT)?.[1];
    return amount !== undefined && digits(amount) !== digits(job.salary);
  });
}

const UNCONFIRMED = /not confirm|unconfirmed|təsdiq|не подтвержд/i;

export function cityClaims(text: string, unconfirmed: Job[]): string[] {
  const urls = new Set(unconfirmed.map(({ url }) => url));
  return text.split('\n').filter((line) => urls.has(linksIn(line)[0] ?? '') && !UNCONFIRMED.test(line));
}
