import { expect, test } from 'vitest';
import { questionsLeft, today } from './usage';

test.each([
  [undefined, 3],
  ['2026-12-31:1', 2],
  ['2026-12-31:3', 0],
  ['2026-12-31:9', 0],
  ['2026-12-30:3', 3],
  ['2026-12-31:-5', 3],
  ['nonsense', 3],
])('cookie %s leaves %i questions', (cookie, left) => {
  expect(questionsLeft(cookie, '2026-12-31')).toBe(left);
});

test('starts a new day at midnight in Baku', () => {
  expect(today(new Date('2026-12-31T19:59:00Z'))).toBe('2026-12-31');
  expect(today(new Date('2026-12-31T20:00:00Z'))).toBe('2027-01-01');
});
