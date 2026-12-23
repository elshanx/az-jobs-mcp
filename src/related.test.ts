import { deepStrictEqual, strictEqual } from 'node:assert';
import { describe, test } from 'node:test';
import { relatedTerms, withRelated } from './related.ts';

const jobs = (...slugs: string[]) => slugs.map((slug) => ({ slug }));

describe('relatedTerms', () => {
  test('widens a framework to the role words', () => {
    deepStrictEqual(relatedTerms('React'), [
      'frontend',
      'front-end',
      'full-stack',
      'javascript',
      'developer',
      'proqramçı',
      'proqramlaşdırma',
      'программист',
    ]);
  });

  test('tries the other spellings first', () => {
    deepStrictEqual(relatedTerms('front-end').slice(0, 2), ['frontend', 'front end']);
  });

  test('translates a Russian role', () => {
    deepStrictEqual(relatedTerms('бухгалтер'), ['accountant', 'mühasib']);
  });

  test('splits a phrase into words', () => {
    strictEqual(relatedTerms('developer java').includes('java'), true);
  });

  test('gives nothing for an unknown word', () => {
    deepStrictEqual(relatedTerms('azercell'), []);
  });
});

describe('withRelated', () => {
  test('adds related jobs once, without the exact matches', async () => {
    const page = await withRelated({ jobs: jobs('a') }, 'бухгалтер', async () => jobs('a', 'b'));

    deepStrictEqual(page.related?.jobs, [{ slug: 'b', matched_by: 'accountant' }]);
  });

  test('does not search again when there are enough matches', async () => {
    let calls = 0;
    await withRelated({ jobs: jobs('a', 'b', 'c', 'd', 'e') }, 'react', async (): Promise<{ slug: string }[]> => {
      calls++;
      return [];
    });

    strictEqual(calls, 0);
  });

  test('keeps the exact matches when a related search fails', async () => {
    const page = await withRelated({ jobs: jobs('a') }, 'react', async (): Promise<{ slug: string }[]> => {
      throw new Error('429');
    });

    deepStrictEqual(page, { jobs: jobs('a') });
  });
});
