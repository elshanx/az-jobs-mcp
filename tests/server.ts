import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import accountant from './fixtures/search-accountant-baku.json';
import developer from './fixtures/search-developer.json';
import filters from './fixtures/filters.json';
import job from './fixtures/job.json';
import regions from './fixtures/regions.json';

const API = 'https://api.jobsearch.az/api';

const nothing = { success: true, data: { items: [], pagination: { current_page: 1, next_page: null } } };

function search({ request }: { request: Request }) {
  const params = new URL(request.url).searchParams;
  const query = params.get('search');
  if (query === 'accountant') return HttpResponse.json(accountant);
  if (query === 'developer' && !params.get('region_id')) return HttpResponse.json(developer);
  if (query === 'broken') return new HttpResponse(null, { status: 500 });
  return HttpResponse.json(nothing);
}

export const server = setupServer(
  http.get(`${API}/vacancies`, search),
  http.get(`${API}/vacancies/:slug`, () => HttpResponse.json(job)),
  http.get(`${API}/vacancy-filters`, () => HttpResponse.json(filters)),
  http.get(`${API}/regions`, () => HttpResponse.json(regions)),
);
