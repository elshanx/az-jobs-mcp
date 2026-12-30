import type { Metadata } from 'next';
import { Suspense } from 'react';
import { z } from 'zod';
import { searchUrl } from '@/common/jobs/searchUrl';
import { Results } from './_components/Results';
import { SearchForm } from './_components/SearchForm';

export const metadata: Metadata = { title: 'Search jobs without AI | az-jobs' };

const id = z.coerce.number().int().positive().optional().catch(undefined);

const searchInput = z.object({
  query: z.string().trim().max(100).optional().catch(undefined),
  region: id,
  job_type: id,
  posted_within: id,
  page: id,
});

export default async function SearchPage({ searchParams }: PageProps<'/search'>) {
  const input = searchInput.parse(await searchParams);
  const key = searchUrl(input);

  return (
    <main className="mx-auto w-full max-w-[47.5rem] flex-1 px-5 pt-6 pb-16">
      <h1 className="text-3xl leading-tight font-medium tracking-[-0.03em]">Search without AI</h1>
      <p className="mt-2 mb-6 max-w-[60ch] text-soft">
        A normal search of jobsearch.az. Many posts name no city, so a city filter can hide some jobs.
      </p>
      <SearchForm key={`form ${key}`} input={input} />
      <Suspense key={key} fallback={<p className="mt-8 text-soft">Searching jobsearch.az</p>}>
        <Results input={input} />
      </Suspense>
    </main>
  );
}
