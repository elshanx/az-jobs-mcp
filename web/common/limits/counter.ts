import { z } from 'zod';

const TIMEOUT = 1_500;

const reply = z.tuple([z.object({ result: z.number() }), z.object({ result: z.number() })]);

export interface Store {
  url: string;
  token: string;
}

export function sharedStore(env: Record<string, string | undefined> = process.env): Store | null {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;
  if (!url && !token) return null;
  if (!url || !token) throw new Error('Set both UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN');
  return { url, token };
}

export async function increment({ url, token }: Store, key: string, seconds: number): Promise<number> {
  const response = await fetch(new URL('/multi-exec', url), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify([
      ['INCR', key],
      ['EXPIRE', key, seconds],
    ]),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`Upstash answered HTTP ${response.status}`);
  const [count] = reply.parse(await response.json());
  return count.result;
}
