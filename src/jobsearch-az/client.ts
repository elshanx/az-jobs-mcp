import { randomUUID } from 'node:crypto';
import { request, unreadable, type Lang } from '../shared.ts';

export type { Lang };

export const SITE = 'https://jobsearch.az';
const API = 'https://api.jobsearch.az/api';
const guestToken = randomUUID();

export interface Paged<T> {
  items: T[];
  pagination: { current_page: number; next_page: number | null };
}

interface Envelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export type Query = Record<string, string | number | undefined>;

export async function getData<T>(path: string, lang: Lang, query: Query = {}): Promise<T> {
  const url = new URL(`${API}/${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }
  const res = await request(url, {
    Accept: 'application/json',
    'X-Guest-Token': guestToken,
    'X-Accept-Language': lang,
  });
  const body = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!res.ok) throw new Error(`jobsearch.az returned HTTP ${res.status}${body?.message ? `: ${body.message}` : ''}`);
  if (body?.data === undefined) throw new Error(unreadable('jobsearch.az'));
  return body.data;
}

export const nonEmpty = (values: (string | null | undefined)[] = []): string[] =>
  values.filter((value): value is string => Boolean(value?.trim()));
