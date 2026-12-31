import { isStepCount, streamText, toUIMessageStream } from 'ai';
import { getFilters } from '@/common/jobs/jobs';
import { instructions } from './instructions';
import type { ChosenModel } from './model';
import { plainSearch } from './plainSearch';
import { isQuotaError } from './quota';
import { createTools } from './tools';
import type { ChatChunk, Exchange } from './types';

const MAX_STEPS = 4;

interface Question {
  messages: Exchange[];
  chosen: ChosenModel;
  signal?: AbortSignal;
}

async function* modelChunks({ messages, chosen, signal }: Question): AsyncGenerator<ChatChunk> {
  const question = messages.at(-1)?.content ?? '';
  const tools = createTools(question);
  let failure: unknown;
  const result = streamText({
    model: chosen.model,
    instructions: instructions(await getFilters(), question),
    messages,
    tools,
    reasoning: 'low',
    maxOutputTokens: 1_000,
    maxRetries: 1,
    stopWhen: isStepCount(MAX_STEPS),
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

export async function* answer(question: Question): AsyncGenerator<ChatChunk> {
  let hasJobs = false;
  try {
    for await (const chunk of modelChunks(question)) {
      hasJobs ||= chunk.type === 'tool-output-available';
      yield chunk;
    }
  } catch (error) {
    if (!isQuotaError(error)) throw error;
    if (hasJobs) yield { type: 'data-fallback', data: { reason: 'model_quota' } };
    else yield* plainSearch(question.messages.at(-1)?.content ?? '', 'model_quota');
  }
}
