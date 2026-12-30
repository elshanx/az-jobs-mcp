import { APICallError, simulateReadableStream } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import type { ChosenModel } from '@/common/chat/model';

type StreamResult = Awaited<ReturnType<MockLanguageModelV4['doStream']>>;
type StreamPart = StreamResult['stream'] extends ReadableStream<infer Part> ? Part : never;

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 1, text: 1, reasoning: undefined },
};

export const says = (text: string): StreamPart[] => [
  { type: 'text-start', id: '1' },
  { type: 'text-delta', id: '1', delta: text },
  { type: 'text-end', id: '1' },
  { type: 'finish', finishReason: { unified: 'stop', raw: undefined }, usage },
];

export const calls = (toolName: string, input: object): StreamPart[] => [
  { type: 'tool-call', toolCallId: 'call', toolName, input: JSON.stringify(input) },
  { type: 'finish', finishReason: { unified: 'tool-calls', raw: undefined }, usage },
];

export const quotaError = (): APICallError =>
  new APICallError({
    message: 'Rate limit reached',
    url: 'https://api.groq.com',
    requestBodyValues: {},
    statusCode: 429,
    isRetryable: false,
  });

export function fakeModel(...steps: (StreamPart[] | Error)[]) {
  const model = new MockLanguageModelV4({
    doStream: async () => {
      const step = steps.shift();
      if (!step) throw new Error('The test has no more steps');
      if (step instanceof Error) throw step;
      return { stream: simulateReadableStream({ chunks: step }) };
    },
  });
  return { chosen: { name: 'fake', model } satisfies ChosenModel, model };
}
