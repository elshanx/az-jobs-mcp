import type { SearchInput } from './jobs';

export function searchUrl(input: SearchInput): string {
  const params = new URLSearchParams(
    Object.entries(input).flatMap(([key, value]) => (value ? [[key, String(value)]] : [])),
  );
  return params.size ? `/search?${params}` : '/search';
}
