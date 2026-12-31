import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { POST } from '@/app/api/mcp/route';
import { server } from '@/tests/server';
import { isOverQuestionLimit } from './limits';

const STORE = 'https://store.upstash.io';

function countInStore(): Map<string, number> {
  const counts = new Map<string, number>();
  server.use(
    http.post(`${STORE}/multi-exec`, async ({ request }) => {
      const [[, key]] = (await request.json()) as [[string, string]];
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return HttpResponse.json([{ result: counts.get(key) }, { result: 1 }]);
    }),
  );
  return counts;
}

const from = (ip: string) => new Headers({ 'x-nf-client-connection-ip': ip });

async function askTimes(times: number, headers: Headers): Promise<boolean[]> {
  const results: boolean[] = [];
  for (let index = 0; index < times; index += 1) results.push(await isOverQuestionLimit(headers));
  return results;
}

const listTools = () =>
  POST(
    new Request('http://localhost/api/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json, text/event-stream',
        'x-nf-client-connection-ip': '5.191.0.7',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    }),
  );

beforeEach(() => {
  vi.stubEnv('UPSTASH_REDIS_REST_URL', STORE);
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'token');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test('stops the 11th question of a network and no other network', async () => {
  const counts = countInStore();

  const results = await askTimes(11, from('5.191.0.7'));

  expect(results.indexOf(true)).toBe(10);
  expect(await isOverQuestionLimit(from('5.191.0.8'))).toBe(false);
  expect([...counts.keys()].join()).not.toContain('5.191');
});

test('lets questions through when the store fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(http.post(`${STORE}/multi-exec`, () => new HttpResponse(null, { status: 500 })));

  expect(await isOverQuestionLimit(from('5.191.0.7'))).toBe(false);
});

test('has no shared limit without a store', async () => {
  vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');

  expect(await isOverQuestionLimit(from('5.191.0.7'))).toBe(false);
});

test('answers 429 after 30 MCP requests in a minute', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(1_800_000_000_000);
  countInStore();
  const statuses: number[] = [];

  for (let index = 0; index < 31; index += 1) statuses.push((await listTools()).status);

  expect(statuses.indexOf(429)).toBe(30);
  expect(statuses[0]).toBe(200);
});
