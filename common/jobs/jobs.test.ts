import { expect, test } from 'vitest';
import { searchJobs } from './jobs';

test('adds jobs without a confirmed city when the city search finds few', async () => {
  const result = await searchJobs({ query: 'developer', region: 1 });

  expect(result.jobs).toEqual([]);
  expect(result.city_not_confirmed).toHaveLength(8);
  expect(result.city_not_confirmed?.[0]).not.toHaveProperty('city');
});

test('names the city only when the search filtered by it', async () => {
  const result = await searchJobs({ query: 'accountant', region: 1 });

  expect(result.jobs[0]?.city).toBe('Bakı');
  expect(result.more).toBe(true);
  expect(result).not.toHaveProperty('city_not_confirmed');
});
