import { deepStrictEqual, strictEqual } from 'node:assert';
import { test } from 'node:test';
import { htmlToText } from '../shared.ts';
import { searchQuery } from './jobs.ts';

test('searchQuery maps listing type and filters to API params', () => {
  const query = searchQuery({ lang: 'en', query: ' react ', type: 'training', region: 1, subcategory: 2 });

  deepStrictEqual(Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined)), {
    search: 'react',
    ad_type_id: 5,
    region_id: 1,
    child_category_id: 2,
  });
});

test('searchQuery sends no listing type when none is given', () => {
  strictEqual(searchQuery({ lang: 'en' }).ad_type_id, undefined);
});

test('htmlToText keeps list structure and decodes entities', () => {
  strictEqual(
    htmlToText('<p><strong>Job&nbsp;Summary:</strong></p>\n<ul><li>React &amp; TS</li><li>Git</li></ul>'),
    'Job Summary:\n- React & TS\n- Git',
  );
});
