import { expect, test } from 'vitest';
import { linksIn, withoutUnfinishedLink } from './links';

test('finds the urls of Markdown links', () => {
  expect(linksIn('See [A](https://jobsearch.az/vacancies/a) and [B](https://x.az/b).')).toEqual([
    'https://jobsearch.az/vacancies/a',
    'https://x.az/b',
  ]);
});

test.each(['Look at [Acc', 'Look at [Accountant]', 'Look at [Accountant](https://jobs'])(
  'hides a link that is still streaming: %s',
  (text) => {
    expect(withoutUnfinishedLink(text)).toBe('Look at ');
  },
);

test('keeps a finished link', () => {
  expect(withoutUnfinishedLink('[A](https://a.az)')).toBe('[A](https://a.az)');
});
