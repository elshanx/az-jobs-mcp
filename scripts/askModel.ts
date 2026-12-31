import { readUIMessageStream } from 'ai';
import { answer } from '@/common/chat/answer';
import { chooseModel, type ChosenModel } from '@/common/chat/model';
import type { Recording } from '@/common/chat/recordings';
import type { ChatChunk, ChatMessage } from '@/common/chat/types';

export const PAUSE = 65_000;

export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export function requireModel(): ChosenModel {
  const chosen = chooseModel();
  if (!chosen) throw new Error('Set the model key in .env.local first');
  return chosen;
}

export async function askModel(chosen: ChosenModel, question: string) {
  const started = Date.now();
  const chunks: Recording['chunks'] = [];
  for await (const chunk of answer({ chosen, messages: [{ role: 'user', content: question }] })) {
    chunks.push({ at: Date.now() - started, chunk });
  }
  if (chunks.some(({ chunk }) => chunk.type === 'data-fallback'))
    throw new Error('The model did not finish: quota used up or no answer');
  return { chunks, seconds: (Date.now() - started) / 1_000 };
}

export async function toMessage(chunks: Recording['chunks']): Promise<ChatMessage> {
  const stream = new ReadableStream<ChatChunk>({
    start(controller) {
      for (const { chunk } of chunks) controller.enqueue(chunk);
      controller.close();
    },
  });
  const messages = await Array.fromAsync(readUIMessageStream<ChatMessage>({ stream }));
  const last = messages.at(-1);
  if (!last) throw new Error('The model sent nothing');
  return last;
}
