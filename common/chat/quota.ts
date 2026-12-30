import { APICallError, RetryError, StreamProviderError } from 'ai';

const QUOTA_STATUSES = [413, 429];

export function isQuotaError(error: unknown): boolean {
  if (RetryError.isInstance(error)) return isQuotaError(error.lastError);
  if (!APICallError.isInstance(error) && !StreamProviderError.isInstance(error)) return false;
  return QUOTA_STATUSES.includes(Number(error.statusCode));
}
