import { deepStrictEqual, strictEqual } from 'node:assert';
import { describe, test } from 'node:test';
import { relatedTerms, withRelated } from './related.ts';

const jobs = (...slugs: string[]) => slugs.map((slug) => ({ slug }));

describe('relatedTerms', () => {
  test('translates a Russian role', () => {
    deepStrictEqual(relatedTerms('бухгалтер'), ['accountant', 'mühasib']);
  });

  test('translates a phrase as a whole, so a marketing manager is not any manager', () => {
    deepStrictEqual(relatedTerms('marketing manager'), ['marketinq menecer', 'маркетинг менеджер']);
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
    await withRelated({ jobs: jobs('a', 'b', 'c', 'd', 'e') }, 'accountant', async (): Promise<{ slug: string }[]> => {
      calls++;
      return [];
    });

    strictEqual(calls, 0);
  });

  test('keeps the exact matches when a related search fails', async () => {
    const page = await withRelated({ jobs: jobs('a') }, 'accountant', async (): Promise<{ slug: string }[]> => {
      throw new Error('429');
    });

    deepStrictEqual(page, { jobs: jobs('a') });
  });
});
