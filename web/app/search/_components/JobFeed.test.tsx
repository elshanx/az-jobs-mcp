// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { SearchResult } from '@/common/jobs/slim';
import { server } from '@/tests/server';
import { JobFeed } from './JobFeed';
import { SearchProvider } from './SearchProvider';

const watching = new Set<(entries: { isIntersecting: boolean }[]) => void>();

class FakeObserver {
  constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
  observe() {
    watching.add(this.callback);
  }
  disconnect() {
    watching.delete(this.callback);
  }
}

const reachEnd = () => act(() => watching.forEach((callback) => callback([{ isIntersecting: true }])));

const page = (slugs: string[], more: boolean): SearchResult => ({
  jobs: slugs.map((slug) => ({ title: `Job ${slug}`, slug, url: `https://jobsearch.az/vacancies/${slug}` })),
  more,
});

const show = (initial: SearchResult) =>
  render(
    <SearchProvider>
      <JobFeed input={{ query: 'driver' }} initial={initial} />
    </SearchProvider>,
  );

beforeEach(() => vi.stubGlobal('IntersectionObserver', FakeObserver));
afterEach(() => {
  cleanup();
  watching.clear();
  vi.unstubAllGlobals();
});

test('adds the next page at the end of the list, without repeated jobs', async () => {
  const asked: string[] = [];
  server.use(
    http.get('*/api/search', ({ request }) => {
      asked.push(new URL(request.url).search);
      return HttpResponse.json(page(['b', 'c'], false));
    }),
  );
  show(page(['a', 'b'], true));

  await reachEnd();

  expect(await screen.findByText('That is all: 3 jobs.')).toBeVisible();
  expect(screen.getAllByRole('link')).toHaveLength(3);
  expect(asked).toEqual(['?query=driver&page=2']);
  expect(watching.size).toBe(0);
});

test('does not ask for more when the first page is the only one', () => {
  show(page(['a'], false));

  expect(watching.size).toBe(0);
  expect(screen.queryByText('Loading more jobs')).not.toBeInTheDocument();
});

test('keeps the jobs and offers a retry when a page fails', async () => {
  let works = false;
  server.use(
    http.get('*/api/search', () =>
      works ? HttpResponse.json(page(['b'], false)) : new HttpResponse(null, { status: 502 }),
    ),
  );
  show(page(['a'], true));

  await reachEnd();
  const retry = await screen.findByRole('button', { name: 'Try again' }, { timeout: 3_000 });
  expect(screen.getByRole('link', { name: /Job a/ })).toBeVisible();
  works = true;
  await userEvent.click(retry);

  expect(await screen.findByRole('link', { name: /Job b/ })).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
