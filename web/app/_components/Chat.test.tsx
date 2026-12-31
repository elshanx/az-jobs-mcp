// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { ChatChunk, ChatMessage } from '@/common/chat/types';
import { server } from '@/tests/server';
import { Chat } from './Chat';

const url = 'https://jobsearch.az/vacancies/acme-accountant-1';
const job = { title: 'Accountant', company: 'Acme', city: 'Bakı', slug: 'acme-accountant-1', url };
const toolCall = { toolCallId: '1', toolName: 'jobsearch_az_search_jobs', input: { query: 'accountant' } };
const recordings = [{ id: 'one', question: 'Any driver jobs?', recordedAt: '2026-12-31T10:00:00Z' }];

const found: ChatChunk[] = [
  { type: 'tool-input-available', ...toolCall },
  { type: 'tool-output-available', toolCallId: '1', output: { jobs: [job], more: false, filters: ['Bakı'] } },
];

const text = (delta: string): ChatChunk[] => [
  { type: 'text-start', id: 't' },
  { type: 'text-delta', id: 't', delta },
  { type: 'text-end', id: 't' },
];

function reply(chunks: ChatChunk[], hang = false) {
  const bodies: unknown[] = [];
  server.use(
    http.post('*/api/chat', async ({ request }) => {
      bodies.push(await request.json());
      const stream = createUIMessageStream<ChatMessage>({
        async execute({ writer }) {
          for (const chunk of chunks) writer.write(chunk);
          if (hang) await new Promise(() => {});
        },
      });
      return createUIMessageStreamResponse({ stream });
    }),
  );
  return bodies;
}

async function ask(question = 'accountant in Baku') {
  const user = userEvent.setup();
  render(<Chat aiReady initialLeft={3} recordings={recordings} />);
  await user.type(screen.getByLabelText('Your question'), `${question}{Enter}`);
  return user;
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn(() => Promise.resolve());
});
afterEach(cleanup);

test('shows the finished step, the answer and a card that links to the post', async () => {
  reply([...found, ...text(`Try [Accountant](${url}).`)]);

  await ask();

  expect(await screen.findByText('Searched jobsearch.az: “accountant”, Bakı')).toBeVisible();
  const card = within(screen.getByRole('list', { name: 'Jobs' })).getByRole('link', { name: /Accountant/ });
  expect(card).toHaveAttribute('href', url);
  expect(await screen.findByText('Named in the answer')).toBeVisible();
});

test('does not link to a job the tools did not return', async () => {
  reply([...found, ...text('Try [Invented job](https://jobsearch.az/vacancies/invented-9).')]);

  await ask();

  expect(await screen.findByText('Invented job')).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Invented job' })).not.toBeInTheDocument();
});

test('stops a running answer', async () => {
  reply([{ type: 'tool-input-available', ...toolCall }], true);
  const user = await ask();
  await screen.findByText('Searching jobsearch.az: “accountant”');

  await user.click(screen.getByRole('button', { name: 'Stop' }));

  expect(await screen.findByText('You stopped this answer.')).toBeVisible();
  expect(screen.getByText('Stopped searching jobsearch.az: “accountant”')).toBeVisible();
});

test('shows a failed tool call', async () => {
  reply([
    { type: 'tool-input-available', ...toolCall },
    { type: 'tool-output-error', toolCallId: '1', errorText: 'jobsearch.az returned HTTP 500' },
  ]);

  await ask();

  expect(await screen.findByText('Could not search jobsearch.az: “accountant”')).toBeVisible();
  expect(screen.getByText('jobsearch.az returned HTTP 500')).toBeVisible();
});

test('explains the daily limit and links to the normal search', async () => {
  reply([{ type: 'data-fallback', data: { reason: 'visitor_limit', query: 'accountant', region: 1 } }, ...found]);

  await ask();

  expect(await screen.findByText(/You have used your 3 AI questions for today/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Change the words or filters' })).toHaveAttribute(
    'href',
    '/search?query=accountant&region=1',
  );
});

test('offers another try after an error', async () => {
  server.use(http.post('*/api/chat', () => HttpResponse.error()));
  const user = await ask();
  await screen.findByRole('alert');
  reply(found);

  await user.click(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByRole('list', { name: 'Jobs' })).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('replays a recording and labels it', async () => {
  const bodies = reply([{ type: 'start', messageMetadata: { recordedAt: '2026-12-31T10:00:00Z' } }, ...found]);
  render(<Chat aiReady initialLeft={3} recordings={recordings} />);

  await userEvent.click(screen.getByRole('button', { name: /Any driver jobs/ }));

  expect(await screen.findByText('Recorded 31 December 2026')).toBeVisible();
  expect(bodies).toEqual([{ recording: 'one' }]);
});
