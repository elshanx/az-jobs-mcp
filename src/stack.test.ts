import { deepStrictEqual, strictEqual } from 'node:assert';
import { describe, test } from 'node:test';
import { onlyStack } from './stack-search.ts';
import { findStack, textFits, titleFits, type Stack } from './stack.ts';

const stack = (query: string) => findStack(query) as Stack;

describe('findStack', () => {
  test('is empty for a search that names no stack', () => {
    strictEqual(findStack('mühasib'), null);
  });

  test('does not read javascript as java', () => {
    deepStrictEqual(stack('javascript').sides, ['frontend']);
  });
});

describe('titleFits', () => {
  for (const [query, title, expected] of [
    ['frontend', 'Front-end Developer', true],
    ['frontend', 'React Developer', true],
    ['frontend', 'Java backend developer (Senior)', false],
    ['frontend', 'C# proqramçı', false],
    ['frontend', 'Full-Stack Developer', false],
    ['frontend', 'Senior Developer', 'read'],
    ['frontend', 'Junior QA Engineer', false],
    ['react', 'Satış kanalları üzrə baş mütəxəssis', false],
    ['backend', 'Mühəndis-proqramlaşdırıcı', 'read'],
    ['backend', 'C# proqramçı', true],
    ['backend', 'Kiçik .NET Developer', true],
    ['backend', 'Frontend Developer', false],
    ['full stack', 'Leading Full-Stack Developer (AI)', true],
    ['react', 'Junior React Native Developer', true],
    ['react', 'Junior / Middle Java Developer', false],
    ['react', '1C developer', false],
    ['react', 'Full-Stack Developer', 'read'],
    ['java', 'C# proqramçı', 'read'],
  ] as const) {
    test(`${query}: ${title} is ${expected}`, () => {
      strictEqual(titleFits(title, stack(query)), expected);
    });
  }
});

describe('textFits', () => {
  test('needs the technology that the user named', () => {
    strictEqual(textFits('Vue.js and TypeScript', stack('react')), false);
    strictEqual(textFits('React.js, Next.js', stack('react')), true);
  });

  test('gives a mixed job to the side it names more', () => {
    strictEqual(textFits('Java, Python, PHP and some JavaScript', stack('frontend')), false);
    strictEqual(textFits('React, TypeScript, works with a Java team', stack('frontend')), true);
  });
});

describe('onlyStack', () => {
  const job = (slug: string, title: string) => ({ slug, title });

  test('returns only jobs of the stack, from the page and the extra searches', async () => {
    const page = { jobs: [job('a', 'Senior Backend Developer'), job('b', 'Frontend Developer')] };

    const result = await onlyStack(page, stack('frontend'), true, {
      search: async () => [job('c', 'Developer'), job('d', 'Software Developer'), job('e', 'Java Developer')],
      read: async ({ slug }) => (slug === 'c' ? 'React and TypeScript' : 'Java and SQL'),
      titlesOnly: true,
    });

    deepStrictEqual(result, { jobs: [job('b', 'Frontend Developer'), job('c', 'Developer')] });
  });

  test('lists a job that it could not read, and does not call it a match', async () => {
    const result = await onlyStack({ jobs: [job('a', 'Developer')] }, stack('react'), false, {
      search: async (): Promise<{ slug: string; title: string }[]> => [],
      read: async () => Promise.reject(new Error('429')),
      titlesOnly: true,
    });

    deepStrictEqual(result, { jobs: [], not_checked: [job('a', 'Developer')] });
  });

  test('warns when an extra search fails, so an empty result is not read as no jobs', async () => {
    const result = await onlyStack({ jobs: [] }, stack('react'), true, {
      search: async (): Promise<{ slug: string; title: string }[]> => Promise.reject(new Error('429')),
      read: async () => '',
      titlesOnly: false,
    });

    deepStrictEqual(result.warning, '5 extra searches failed, so some jobs can be missing.');
  });
});
