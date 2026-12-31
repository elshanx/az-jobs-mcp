import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState } from 'react';
import { toHistory, toTurns } from '@/common/chat/turns';
import type { ChatMessage } from '@/common/chat/types';

const transport = new DefaultChatTransport<ChatMessage>({
  prepareSendMessagesRequest: ({ messages }) => {
    const recording = messages.findLast(({ role }) => role === 'user')?.metadata?.recording;
    return { body: recording ? { recording } : { messages: toHistory(messages) } };
  },
});

export function useJobChat() {
  const [stoppedIds, setStoppedIds] = useState<string[]>([]);
  const { messages, sendMessage, setMessages, regenerate, clearError, status, stop } = useChat<ChatMessage>({
    transport,
  });
  const turns = toTurns(messages);
  const lastId = turns.at(-1)?.id;
  const busy = status === 'submitted' || status === 'streaming';

  return {
    turns,
    busy,
    failed: status === 'error',
    stoppedIds,
    left: messages.findLast(({ metadata }) => metadata?.left !== undefined)?.metadata?.left,
    ask: (text: string) => void sendMessage({ text }),
    replay: (recording: string, text: string) => void sendMessage({ text, metadata: { recording } }),
    retry: () => void regenerate(),
    stop: () => {
      if (!busy) return;
      if (lastId) setStoppedIds((ids) => [...ids, lastId]);
      void stop();
    },
    startOver: () => {
      setMessages([]);
      clearError();
    },
  };
}
