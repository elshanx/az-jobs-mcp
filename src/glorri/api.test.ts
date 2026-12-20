import { strictEqual } from 'node:assert';
import { test } from 'node:test';
import { searchQuery } from './api.ts';

test('searchQuery maps filters to Glorri params', async () => {
  const query = await searchQuery({ lang: 'en', query: ' java ', type: 'intern', category: 'education', offset: 15 });

  strictEqual(query.toString(), 'offset=15&limit=18&keyword=java&types%5B%5D=intern&jobFunctions%5B%5D=education');
});
