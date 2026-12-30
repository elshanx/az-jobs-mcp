import { getFilters, searchJobs } from '@/common/jobs/jobs';
import { toKeywords } from '@/common/jobs/keywords';
import type { ChatChunk, FallbackReason } from './types';

const toolName = 'jobsearch_az_search_jobs';
const toolCallId = 'plain-search';

export async function* plainSearch(question: string, reason: FallbackReason): AsyncGenerator<ChatChunk> {
  const cities = await getFilters()
    .then(({ regions }) => regions)
    .catch(() => []);
  const input = toKeywords(question, cities);
  yield { type: 'data-fallback', data: { reason, ...input } };
  yield { type: 'tool-input-available', toolCallId, toolName, input };
  try {
    yield { type: 'tool-output-available', toolCallId, output: await searchJobs(input) };
  } catch (error) {
    const errorText = error instanceof Error ? error.message : 'jobsearch.az did not answer.';
    yield { type: 'tool-output-error', toolCallId, errorText };
  }
}
