import { APICallError } from 'ai';
import { expect, test } from 'vitest';
import { calls, fakeModel, quotaError, says } from '@/tests/fakeModel';
import { answer } from './answer';
import type { ChosenModel } from './model';
import type { ChatChunk } from './types';

const SEARCH = 'jobsearch_az_search_jobs';

async function ask(chosen: ChosenModel, content: string): Promise<ChatChunk[]> {
  return Array.fromAsync(answer({ chosen, messages: [{ role: 'user', content }] }));
}

test('streams the tool call, its jobs and the text', async () => {
  const { chosen } = fakeModel(calls(SEARCH, { query: 'accountant', region: 1 }), says('Here is one.'));

  const chunks = await ask(chosen, 'accountant jobs in Baku');

  expect(chunks).toContainEqual(
    expect.objectContaining({
      type: 'tool-output-available',
      output: expect.objectContaining({ filters: ['Bakı'], jobs: expect.arrayContaining([]) }),
    }),
  );
  expect(chunks).toContainEqual(expect.objectContaining({ type: 'text-delta', delta: 'Here is one.' }));
});

test('sends the model at most 8 short jobs', async () => {
  const { chosen, model } = fakeModel(calls(SEARCH, { query: 'accountant', region: 1 }), says('Done.'));

  await ask(chosen, 'accountant jobs in Baku');

  const sent = model.doStreamCalls[1]?.prompt.findLast(({ role }) => role === 'tool');
  const text = JSON.stringify(sent);
  expect(text.match(/"slug"/g)).toHaveLength(8);
  expect(text).not.toContain('views');
});

test('never sends an email or phone number from a post to the model', async () => {
  const { chosen, model } = fakeModel(
    calls('jobsearch_az_get_job', { slug: 'premium-mining-muhasib-569' }),
    says('Done.'),
  );

  await ask(chosen, 'What does this job ask for?');

  const sent = JSON.stringify(model.doStreamCalls[1]?.prompt);
  expect(sent).toContain('[email in the post]');
  expect(sent).not.toMatch(/hr@example\.com|123 45 67/);
});

test('runs a normal search when the model quota is used up', async () => {
  const { chosen } = fakeModel(quotaError());

  const chunks = await ask(chosen, 'accountant jobs in Baku');

  expect(chunks).toContainEqual({
    type: 'data-fallback',
    data: { reason: 'model_quota', query: 'accountant', region: 1 },
  });
  expect(chunks.at(-1)).toMatchObject({ type: 'tool-output-available' });
});

test('keeps the jobs it found when the quota ends before the text', async () => {
  const { chosen } = fakeModel(calls(SEARCH, { query: 'accountant' }), quotaError());

  const chunks = await ask(chosen, 'accountant jobs');

  expect(chunks.filter(({ type }) => type === 'tool-output-available')).toHaveLength(1);
  expect(chunks.at(-1)).toEqual({ type: 'data-fallback', data: { reason: 'model_quota', kept: true } });
});

test('reports a failed site to the model and the user', async () => {
  const { chosen } = fakeModel(calls(SEARCH, { query: 'broken' }), says('The site did not answer.'));

  const chunks = await ask(chosen, 'broken');

  expect(chunks).toContainEqual(
    expect.objectContaining({ type: 'tool-output-error', errorText: expect.stringContaining('HTTP 500') }),
  );
});

test('throws other model errors, so the app shows its error state', async () => {
  const { chosen } = fakeModel(new Error('no network'));

  await expect(ask(chosen, 'accountant')).rejects.toThrow('no network');
});

test.each([
  ['mühasib işi, maaşı da göstər', 'maaş göstərilməyib'],
  ['Sürücü işi var Bakıda?', 'maaş göstərilməyib'],
  ['работа бухгалтером, какая зарплата?', 'зарплата не указана'],
  ['accountant jobs with pay', 'salary not shown'],
])('names a missing salary in the language of "%s"', async (question, phrase) => {
  const { chosen, model } = fakeModel(calls(SEARCH, { query: 'accountant' }), says('Done.'));

  await ask(chosen, question);

  const sent = JSON.stringify(model.doStreamCalls[1]?.prompt.findLast(({ role }) => role === 'tool'));
  expect(sent).toContain(phrase);
});

test('keeps the last step for the answer text', async () => {
  const search = calls(SEARCH, { query: 'accountant' });
  const { chosen, model } = fakeModel(search, search, search, search, says('Here is what I found.'));

  const chunks = await ask(chosen, 'accountant jobs');

  expect(chunks).toContainEqual(expect.objectContaining({ type: 'text-delta', delta: 'Here is what I found.' }));
  expect(model.doStreamCalls.map(({ toolChoice }) => toolChoice?.type)).toEqual([
    'auto',
    'auto',
    'auto',
    'auto',
    'none',
  ]);
});

test('says so when the model finds jobs but writes nothing', async () => {
  const { chosen } = fakeModel(calls(SEARCH, { query: 'accountant' }), says(''));

  const chunks = await ask(chosen, 'accountant jobs');

  expect(chunks.at(-1)).toEqual({ type: 'data-fallback', data: { reason: 'no_answer', kept: true } });
});

test('runs a normal search when the model finds and writes nothing', async () => {
  const { chosen } = fakeModel(calls(SEARCH, { query: 'nothing' }), says(''));

  const chunks = await ask(chosen, 'accountant jobs in Baku');

  expect(chunks).toContainEqual({
    type: 'data-fallback',
    data: { reason: 'no_answer', query: 'accountant', region: 1 },
  });
});

test('keeps the jobs when the model refuses to stop searching', async () => {
  const refusal = new APICallError({
    message: 'Tool choice is none, but model called a tool',
    url: 'https://api.groq.com',
    requestBodyValues: {},
    statusCode: 400,
  });
  const { chosen } = fakeModel(calls(SEARCH, { query: 'accountant' }), refusal);

  const chunks = await ask(chosen, 'accountant jobs');

  expect(chunks.at(-1)).toEqual({ type: 'data-fallback', data: { reason: 'no_answer', kept: true } });
});
