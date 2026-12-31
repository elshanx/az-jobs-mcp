import { expect, test } from 'vitest';
import type { ChatMessage } from '@/common/chat/types';
import { problemsIn } from './check';
import type { EvalQuestion } from './questions';

const url = 'https://jobsearch.az/vacancies/acme-accountant-1';
const expected: EvalQuestion = { question: '', tool: 'search', anyOf: [{ query: /accountant/, region: 1 }] };

const reply = (text: string, region = 1): ChatMessage => ({
  id: '1',
  role: 'assistant',
  parts: [
    {
      type: 'tool-jobsearch_az_search_jobs',
      toolCallId: '1',
      state: 'output-available',
      input: { query: 'accountant', region },
      output: { jobs: [{ title: 'Accountant', slug: 'acme-accountant-1', url }], more: false },
    },
    { type: 'text', text },
  ],
});

test('accepts an answer that names only returned jobs', () => {
  expect(problemsIn(expected, reply(`- [Accountant](${url})`))).toEqual([]);
});

test('catches a job the tools did not return', () => {
  expect(problemsIn(expected, reply(`[X](${url}2)`))).toEqual([`links the tools did not return: ${url}2`]);
});

test('catches a list item without a link', () => {
  expect(problemsIn(expected, reply('- Senior accountant at Acme'))).toEqual(['1 jobs named without a link']);
});

test('catches a wrong city', () => {
  expect(problemsIn(expected, reply('One job.', 2))[0]).toContain('filters do not match');
});

test('catches a tool call for an unrelated question', () => {
  expect(problemsIn({ question: '', tool: 'none' }, reply('No.'))).toEqual(['called a tool it did not need']);
});

test('catches a filter the question did not ask for', () => {
  const narrowed = reply('Nothing found.');
  const [call] = narrowed.parts;
  if (call?.type === 'tool-jobsearch_az_search_jobs') call.input = { query: 'accountant', region: 1, posted_within: 1 };

  expect(problemsIn(expected, narrowed)).toEqual(['filters the question did not ask for: posted_within']);
});

test('catches an answer in another language', () => {
  expect(problemsIn({ ...expected, answerLetters: /ə/ }, reply('Nothing found.'))).toEqual([
    'answered in another language',
  ]);
});
