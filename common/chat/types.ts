import type { InferUITools, UIMessage, UIMessageChunk } from 'ai';
import type { createTools } from './tools';

export type FallbackReason = 'no_key' | 'visitor_limit' | 'network_limit' | 'model_quota';

export interface ChatMetadata {
  model?: string;
  left?: number;
  recordedAt?: string;
  recording?: string;
}

export interface FallbackNotice {
  reason: FallbackReason;
  query?: string;
  region?: number;
}

type DataParts = { fallback: FallbackNotice };

export type ChatTools = InferUITools<ReturnType<typeof createTools>>;
export type ChatMessage = UIMessage<ChatMetadata, DataParts, ChatTools>;
export type ChatChunk = UIMessageChunk<ChatMetadata, DataParts>;

export interface Exchange {
  role: 'user' | 'assistant';
  content: string;
}
