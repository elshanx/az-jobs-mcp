import { getStaticToolName, type ToolUIPart } from 'ai';
import type { ChatTools } from '@/common/chat/types';
import { StepIcon, type StepStatus } from './StepIcon';

type Call = ToolUIPart<ChatTools>;

interface StepProps {
  call: Call;
  active: boolean;
}

function statusOf({ state }: Call, active: boolean): StepStatus {
  if (state === 'output-available') return 'done';
  if (state === 'output-error') return 'failed';
  return active ? 'running' : 'stopped';
}

const VERBS = {
  search: { running: 'Searching', done: 'Searched', failed: 'Could not search', stopped: 'Stopped searching' },
  read: { running: 'Reading', done: 'Read', failed: 'Could not read', stopped: 'Stopped reading' },
};

function describe(call: Call, status: StepStatus): string {
  if (call.type === 'tool-jobsearch_az_get_job') {
    const title = call.state === 'output-available' ? `“${call.output.title}”` : 'one post';
    return `${VERBS.read[status]} ${title}`;
  }
  const filters = call.state === 'output-available' ? (call.output.filters ?? []) : [];
  const words = [call.input?.query && `“${call.input.query}”`, ...filters].filter(Boolean).join(', ');
  return `${VERBS.search[status]} jobsearch.az${words && `: ${words}`}`;
}

export function Step({ call, active }: StepProps) {
  const status = statusOf(call, active);

  return (
    <li>
      <details className="group">
        <summary className="flex min-h-9 list-none items-center gap-3 transition-colors duration-160 hover:text-ink [&::-webkit-details-marker]:hidden">
          <StepIcon status={status} />
          <span className={status === 'failed' ? 'text-bad' : ''}>{describe(call, status)}</span>
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
            className="w-3 flex-none transition-transform duration-160 group-open:rotate-90"
          >
            <path d="m4 2 4 4-4 4" />
          </svg>
        </summary>
        <div className="mt-1 mb-3 ml-7 grid gap-1 font-mono text-[0.8125rem] wrap-anywhere">
          <p>{getStaticToolName(call)}</p>
          <p className="text-ink">{JSON.stringify(call.input ?? {})}</p>
        </div>
      </details>
      {call.state === 'output-error' && <p className="ml-7 pb-2 wrap-anywhere">{call.errorText}</p>}
    </li>
  );
}
