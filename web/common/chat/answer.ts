import { isStepCount, streamText, toUIMessageStream } from 'ai';
import { z } from 'zod';
import { getFilters } from '@/common/jobs/jobs';
import { instructions } from './instructions';
import type { ChosenModel } from './model';
import { plainSearch } from './plainSearch';
import { isModelError, isQuotaError } from './quota';
import { createTools } from './tools';
import type { ChatChunk, Exchange, FallbackReason } from './types';

const MAX_STEPS = 5;
const ANSWER_NOW = 'You have no tool calls left. Do not call a tool. Write the answer now from the results above.';

const foundIn = z
  .object({
    jobs: z.array(z.unknown()).default([]),
    city_not_confirmed: z.array(z.unknown()).default([]),
    slug: z.string().optional(),
  })
  .transform(({ jobs, city_not_confirmed: unconfirmed, slug }) => [...jobs, ...unconfirmed, ...(slug ? [slug] : [])]);

interface Question {
  messages: Exchange[];
  chosen: ChosenModel;
  signal?: AbortSignal;
}

async function* modelChunks({ messages, chosen, signal }: Question): AsyncGenerator<ChatChunk> {
  const question = messages.at(-1)?.content ?? '';
  const tools = createTools(question);
  const system = instructions(await getFilters(), question);
  let failure: unknown;
  const result = streamText({
    model: chosen.model,
    instructions: system,
    messages,
    tools,
    reasoning: 'low',
    maxOutputTokens: 1_000,
    maxRetries: 1,
    stopWhen: isStepCount(MAX_STEPS),
    prepareStep: ({ stepNumber }) =>
      stepNumber === MAX_STEPS - 1
        ? {
            toolChoice: 'none',
            instructions: `${system}\n\n${ANSWER_NOW}`,
          }
        : undefined,
    abortSignal: signal,
    onError: ({ error }) => {
      failure = error;
    },
  });
  const chunks = toUIMessageStream({
    stream: result.stream,
    tools,
    sendStart: false,
    sendReasoning: false,
    redactToolErrors: false,
  });
  for await (const chunk of chunks) {
    if (chunk.type === 'error') throw failure ?? new Error(chunk.errorText);
    yield chunk as ChatChunk;
  }
}

const jobCount = (chunk: ChatChunk): number =>
  chunk.type === 'tool-output-available' ? foundIn.parse(chunk.output).length : 0;

export async function* answer(question: Question): AsyncGenerator<ChatChunk> {
  let hasSearched = false;
  let hasJobs = false;
  let hasText = false;
  let reason: FallbackReason = 'no_answer';
  try {
    for await (const chunk of modelChunks(question)) {
      hasSearched ||= chunk.type === 'tool-output-available';
      hasJobs ||= jobCount(chunk) > 0;
      hasText ||= chunk.type === 'text-delta' && chunk.delta.trim() !== '';
      yield chunk;
    }
    if (hasText || question.signal?.aborted) return;
  } catch (error) {
    if (isQuotaError(error)) reason = 'model_quota';
    else if (!hasSearched || !isModelError(error)) throw error;
  }
  if (hasJobs) yield { type: 'data-fallback', data: { reason, kept: true } };
  else yield* plainSearch(question.messages.at(-1)?.content ?? '', reason);
}
