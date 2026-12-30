import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { DAILY_QUESTIONS } from '@/common/chat/usage';

interface ComposerProps {
  aiReady: boolean;
  busy: boolean;
  docked: boolean;
  left: number;
  onAsk: (question: string) => void;
  onStop: () => void;
  onStartOver: () => void;
  children: ReactNode;
}

function allowance(aiReady: boolean, left: number): string {
  if (!aiReady) return 'AI answers are off: no model key is set. Questions run as a keyword search.';
  if (left === 0) return 'No AI questions left today. Questions run as a keyword search.';
  return `${left} of ${DAILY_QUESTIONS} AI questions left today`;
}

export function Composer({ aiReady, busy, docked, left, onAsk, onStop, onStartOver, children }: ComposerProps) {
  const [question, setQuestion] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !question.trim()) return;
    onAsk(question.trim());
    setQuestion('');
  }

  function stopOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') onStop();
  }

  return (
    <div
      className={docked ? 'sticky bottom-0 mt-auto bg-bg pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]' : 'pb-10'}
    >
      <div className="surface overflow-hidden rounded-[18px] has-[input:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--color-lit)]">
        <form onSubmit={submit} className="flex items-center gap-3 py-2.5 pr-2.5 pl-4.5 sm:pl-5.5">
          <label htmlFor="question" className="sr-only">
            Your question
          </label>
          <input
            id="question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={stopOnEscape}
            placeholder={docked ? 'Ask another question' : 'Accountant jobs in Baku'}
            maxLength={300}
            autoComplete="off"
            enterKeyHint="send"
            className="h-12 min-w-0 flex-1 bg-transparent text-lg tracking-[-0.015em] caret-lit outline-none placeholder:text-[#8b8e96] sm:text-xl"
          />
          {busy ? (
            <button key="stop" type="button" onClick={onStop} className="button bg-raised text-ink hover:bg-hover">
              Stop
            </button>
          ) : (
            <button key="ask" type="submit" className="button bg-ink text-[#111] hover:bg-white">
              {aiReady && left > 0 ? 'Ask' : 'Search'}
            </button>
          )}
        </form>
        {children}
      </div>
      <div className="mt-2 flex min-h-11 items-center justify-between gap-4 px-1 text-sm text-soft">
        <p>{allowance(aiReady, left)}</p>
        {docked && (
          <button
            type="button"
            onClick={onStartOver}
            disabled={busy}
            className="min-h-11 flex-none transition-colors duration-160 hover:text-ink disabled:opacity-50"
          >
            Start over
          </button>
        )}
      </div>
    </div>
  );
}
