interface Entry {
  value: Promise<unknown>;
  expires: number;
}

const MAX_ENTRIES = 200;
const entries = new Map<string, Entry>();

export function cached(key: string, ttl: number, load: () => Promise<unknown>): Promise<unknown> {
  const hit = entries.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = load();
  entries.delete(key);
  entries.set(key, { value, expires: Date.now() + ttl });
  value.catch(() => entries.delete(key));
  const oldest = entries.keys().next().value;
  if (entries.size > MAX_ENTRIES && oldest) entries.delete(oldest);
  return value;
}
