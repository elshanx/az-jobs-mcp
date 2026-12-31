'use client';

import { JobResults } from '@/common/components/JobResults';
import type { SearchInput } from '@/common/jobs/jobs';
import { searchUrl } from '@/common/jobs/searchUrl';
import type { SearchResult } from '@/common/jobs/slim';
import { FeedPage } from './FeedPage';
import { useJobFeed } from './useJobFeed';

interface JobFeedProps {
  input: SearchInput;
  initial: SearchResult;
}

export function JobFeed({ input, initial }: JobFeedProps) {
  const { end, pages, hasMore, failed, loadMore } = useJobFeed(input, initial);
  const [first = [], ...others] = pages;
  const firstPage = input.page ?? 1;
  const count = pages.reduce((total, jobs) => total + jobs.length, 0);

  return (
    <section aria-label="Results" className="mt-8 grid grid-cols-1 gap-2">
      <div>
        <JobResults found={{ jobs: first, unconfirmed: initial.city_not_confirmed ?? [] }} />
      </div>
      {others.map((jobs, index) => (
        <FeedPage key={firstPage + index + 1} jobs={jobs} label={`Jobs, page ${firstPage + index + 1}`} />
      ))}
      <div ref={end} />
      {failed && (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-4">
          <p className="text-bad">The next jobs did not load.</p>
          <button type="button" onClick={loadMore} className="button bg-raised hover:bg-hover">
            Try again
          </button>
        </div>
      )}
      {hasMore && !failed && <p className="mt-3 text-soft">Loading more jobs</p>}
      <output className="mt-3 text-soft">{!hasMore && others.length > 0 && `That is all: ${count} jobs.`}</output>
      <noscript>
        <a href={searchUrl({ ...input, page: firstPage + 1 })}>Next page</a>
      </noscript>
    </section>
  );
}
