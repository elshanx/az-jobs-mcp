import { createUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { answer } from '@/common/chat/answer';
import { chooseModel } from '@/common/chat/model';
import { plainSearch } from '@/common/chat/plainSearch';
import { findRecording, replay } from '@/common/chat/recordings';
import type { ChatChunk, ChatMessage, ChatMetadata } from '@/common/chat/types';
import { DAILY_QUESTIONS, questionsLeft, USAGE_COOKIE, usageCookie } from '@/common/chat/usage';
import { isOverQuestionLimit } from '@/common/limits/limits';

export const maxDuration = 60;

const requestBody = z.union([
  z.object({ recording: z.string().regex(/^[\w-]+$/) }),
  z.object({
    messages: z
      .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(2_000) }))
      .min(1)
      .max(5)
      .refine((messages) => messages.at(-1)?.role === 'user'),
  }),
]);

function respond(chunks: AsyncIterable<ChatChunk>, metadata: ChatMetadata, headers?: HeadersInit): Response {
  const stream = createUIMessageStream<ChatMessage>({
    async execute({ writer }) {
      writer.write({ type: 'start', messageMetadata: metadata });
      for await (const chunk of chunks) writer.write(chunk);
    },
    onError(error) {
      console.error(error);
      return 'The answer stopped because of an error.';
    },
  });
  return createUIMessageStreamResponse({ stream, headers });
}

export async function POST(request: Request): Promise<Response> {
  const body = requestBody.safeParse(await request.json().catch(() => null));
  if (!body.success)
    return Response.json({ error: 'Send 1 to 5 messages of up to 2,000 characters.' }, { status: 400 });

  if ('recording' in body.data) {
    const recording = await findRecording(body.data.recording);
    if (!recording) return Response.json({ error: 'This recording does not exist.' }, { status: 404 });
    return respond(replay(recording), { model: recording.model, recordedAt: recording.recordedAt });
  }

  const { messages } = body.data;
  const question = messages.at(-1)?.content ?? '';
  const chosen = chooseModel();
  if (!chosen) return respond(plainSearch(question, 'no_key'), {});

  const left = questionsLeft((await cookies()).get(USAGE_COOKIE)?.value);
  if (left === 0) return respond(plainSearch(question, 'visitor_limit'), { left });
  if (await isOverQuestionLimit(request.headers)) return respond(plainSearch(question, 'network_limit'), { left: 0 });

  const chunks = answer({ messages, chosen, signal: request.signal });
  const cookie = usageCookie(DAILY_QUESTIONS - left + 1);
  return respond(chunks, { model: chosen.name, left: left - 1 }, { 'Set-Cookie': cookie });
}
