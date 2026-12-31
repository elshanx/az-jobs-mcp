import type { NextRequest } from 'next/server';
import { listJobs } from '@/common/jobs/jobs';
import { searchInput } from '@/common/jobs/searchInput';
import { isOverSearchLimit } from '@/common/limits/limits';

const SHARED_CACHE = {
  'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=300',
  'Netlify-Vary': 'query',
};

export async function GET(request: NextRequest): Promise<Response> {
  if (await isOverSearchLimit(request.headers)) {
    return Response.json({ error: 'Too many requests. Try again in a minute.' }, { status: 429 });
  }
  const input = searchInput.parse(Object.fromEntries(request.nextUrl.searchParams));
  try {
    return Response.json(await listJobs(input), { headers: SHARED_CACHE });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'jobsearch.az did not answer.' }, { status: 502 });
  }
}
