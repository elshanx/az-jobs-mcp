import { APICallError, RetryError, StreamProviderError } from 'ai';

const QUOTA_STATUSES = [413, 429];

const statusOf = (error: unknown): number | undefined => {
  if (RetryError.isInstance(error)) return statusOf(error.lastError);
  if (!APICallError.isInstance(error) && !StreamProviderError.isInstance(error)) return undefined;
  return Number(error.statusCode);
};

export const isModelError = (error: unknown): boolean => statusOf(error) !== undefined;

export const isQuotaError = (error: unknown): boolean => QUOTA_STATUSES.includes(statusOf(error) ?? 0);
