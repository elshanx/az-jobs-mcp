import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';
import type { SearchInput } from '@/common/jobs/jobs';
import { searchUrl } from '@/common/jobs/searchUrl';
import type { SearchResult } from '@/common/jobs/slim';
import { withoutRepeats } from './withoutRepeats';

const LOAD_AHEAD = '2500px 0px';

async function fetchPage(input: SearchInput, page: number, signal: AbortSignal): Promise<SearchResult> {
  const response = await fetch(`/api${searchUrl({ ...input, page })}`, { signal });
  if (!response.ok) throw new Error(`Search answered HTTP ${response.status}`);
  return response.json() as Promise<SearchResult>;
}

export function useJobFeed(input: SearchInput, initial: SearchResult) {
  const firstPage = input.page ?? 1;
  const { data, fetchNextPage, hasNextPage, isFetching, isError } = useInfiniteQuery({
    queryKey: ['jobs', searchUrl(input)],
    queryFn: ({ pageParam, signal }) => fetchPage(input, pageParam, signal),
    initialPageParam: firstPage,
    initialData: { pages: [initial], pageParams: [firstPage] },
    getNextPageParam: ({ more, jobs }, _pages, page) => (more && jobs.length ? page + 1 : undefined),
  });

  const end = useRef<HTMLDivElement>(null);
  const canLoad = hasNextPage && !isFetching && !isError;
  useEffect(() => {
    if (!canLoad || !end.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && void fetchNextPage(), {
      rootMargin: LOAD_AHEAD,
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [canLoad, fetchNextPage]);

  const pages = useMemo(() => withoutRepeats(data.pages.map(({ jobs }) => jobs)), [data.pages]);

  return {
    end,
    pages,
    hasMore: hasNextPage,
    failed: isError && !isFetching,
    loadMore: () => void fetchNextPage(),
  };
}
