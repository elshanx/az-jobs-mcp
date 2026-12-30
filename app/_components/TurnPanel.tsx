import { useEffect, useRef } from 'react';
import { linksIn } from '@/common/chat/links';
import { foundJobs, textOf, type Turn } from '@/common/chat/turns';
import { JobResults } from '@/common/components/JobResults';
import { formatDay } from '@/common/utils/formatDay';
import { Answer } from './Answer';
import { Fallback } from './Fallback';
import { JobsLoading } from './JobsLoading';
import { Steps } from './Steps';

export type TurnState = 'running' | 'done' | 'stopped' | 'failed';

interface TurnPanelProps {
  turn: Turn;
  state: TurnState;
  onRetry: () => void;
}

export function TurnPanel({ turn: { question, reply }, state, onRetry }: TurnPanelProps) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => panel.current?.scrollIntoView({ block: 'start' }), []);

  const found = foundJobs(reply);
  const all = [...found.jobs, ...found.unconfirmed];
  const text = textOf(reply);
  const fallback = reply?.parts.find((part) => part.type === 'data-fallback')?.data;
  const searching = state === 'running' && !all.length && !text;
  const { recordedAt, model } = reply?.metadata ?? {};

  return (
    <article ref={panel} aria-busy={state === 'running'} className="surface scroll-mt-20 rounded-[18px]">
      <header className="flex items-start justify-between gap-5 border-b border-edge px-4.5 py-4 sm:px-5.5">
        <h2 className="text-lg leading-snug tracking-[-0.015em] wrap-anywhere sm:text-xl">{question}</h2>
        {all.length > 0 && (
          <span className="flex-none pt-0.5 text-[0.9375rem] text-lit tabular-nums">
            {all.length} {all.length === 1 ? 'job' : 'jobs'}
          </span>
        )}
      </header>
      <div
        className={`grid gap-x-10 gap-y-6 p-4.5 sm:p-5.5 ${all.length || searching ? 'lg:grid-cols-[5fr_6fr]' : ''}`}
      >
        <div className="grid min-w-0 content-start gap-4">
          {recordedAt && (
            <p className="w-fit rounded-lg bg-lit px-2.5 py-1 text-sm font-medium text-on-lit">
              Recorded {formatDay(recordedAt)}
            </p>
          )}
          {fallback && <Fallback notice={fallback} />}
          <Steps parts={reply?.parts ?? []} state={state} />
          {text && <Answer text={text} jobs={all} running={state === 'running'} />}
          {state === 'stopped' && <p className="text-soft">You stopped this answer.</p>}
          {state === 'failed' && (
            <div role="alert" className="grid justify-items-start gap-3">
              <p className="text-bad">The answer did not arrive. Check your connection, then try again.</p>
              <button type="button" onClick={onRetry} className="button bg-raised hover:bg-hover">
                Try again
              </button>
            </div>
          )}
          {model && state !== 'running' && (
            <p className="text-sm text-soft">Answered by {model}. Check the post before you apply.</p>
          )}
        </div>
        {searching && <JobsLoading />}
        {all.length > 0 && (
          <div className="min-w-0">
            <JobResults found={found} namedUrls={new Set(linksIn(text))} />
          </div>
        )}
      </div>
    </article>
  );
}
