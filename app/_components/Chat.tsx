'use client';

import type { RecordingSummary } from '@/common/chat/recordings';
import { foundJobs } from '@/common/chat/turns';
import { Composer } from './Composer';
import { Examples } from './Examples';
import { TurnPanel, type TurnState } from './TurnPanel';
import { useJobChat } from './useJobChat';

interface ChatProps {
  aiReady: boolean;
  initialLeft: number;
  recordings: RecordingSummary[];
}

export function Chat({ aiReady, initialLeft, recordings }: ChatProps) {
  const { turns, busy, failed, stoppedIds, left = initialLeft, ask, replay, retry, stop, startOver } = useJobChat();
  const last = turns.at(-1);
  const isEmpty = !last;

  function stateOf(id: string): TurnState {
    if (stoppedIds.includes(id)) return 'stopped';
    if (id !== last?.id) return 'done';
    if (failed) return 'failed';
    return busy ? 'running' : 'done';
  }

  function announcement(): string {
    if (!last) return '';
    const state = stateOf(last.id);
    if (state !== 'done') return { running: 'Searching', stopped: 'Stopped', failed: 'The answer failed' }[state];
    const { jobs, unconfirmed } = foundJobs(last.reply);
    return `Answer ready. ${jobs.length + unconfirmed.length} jobs shown.`;
  }

  return (
    <main className={`mx-auto flex w-full flex-1 flex-col px-5 ${isEmpty ? 'max-w-[47.5rem]' : 'max-w-[72rem]'}`}>
      <h1
        className={
          isEmpty
            ? 'mt-[clamp(1.5rem,11svh,7rem)] mb-8 text-center text-[clamp(2rem,8vw,3.5rem)] leading-none font-medium tracking-[-0.04em] text-balance'
            : 'sr-only'
        }
      >
        What work are you looking for?
      </h1>
      {turns.length > 0 && (
        <div className="grid gap-5 pb-8">
          {turns.map((turn) => (
            <TurnPanel key={turn.id} turn={turn} state={stateOf(turn.id)} onRetry={retry} />
          ))}
        </div>
      )}
      <Composer
        aiReady={aiReady}
        busy={busy}
        docked={!isEmpty}
        left={left}
        onAsk={ask}
        onStop={stop}
        onStartOver={startOver}
      >
        {isEmpty && <Examples recordings={recordings} onReplay={replay} />}
      </Composer>
      <output className="sr-only">{announcement()}</output>
    </main>
  );
}
