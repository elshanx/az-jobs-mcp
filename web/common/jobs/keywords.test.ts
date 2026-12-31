import { expect, test } from 'vitest';
import { toKeywords } from './keywords';

const CITIES = [
  { id: 1, title: 'Bakı' },
  { id: 4, title: 'Gəncə' },
];

test.each([
  ['Find accountant jobs in Baku', { query: 'accountant', region: 1 }],
  ['Gəncədə mühasib vakansiyaları', { query: 'mühasib', region: 4 }],
  ['Senior C# developer in Ganja, please', { query: 'Senior C# developer', region: 4 }],
  ['What are the latest jobs?', {}],
])('%s', (question, input) => {
  expect(toKeywords(question, CITIES)).toEqual(input);
});
