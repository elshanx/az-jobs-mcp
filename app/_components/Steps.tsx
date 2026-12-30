import type { ChatMessage } from '@/common/chat/types';
import { Mark } from '@/common/components/Mark';
import { Step } from './Step';
import type { TurnState } from './TurnPanel';

interface StepsProps {
  parts: ChatMessage['parts'];
  state: TurnState;
}

export function Steps({ parts, state }: StepsProps) {
  const calls = parts.filter(
    (part) => part.type === 'tool-jobsearch_az_search_jobs' || part.type === 'tool-jobsearch_az_get_job',
  );
  const last = parts.at(-1);
  const thinking = state === 'running' && !(last && 'state' in last && last.state !== 'output-available');

  if (!calls.length && !thinking) return null;

  return (
    <ul aria-label="Steps" className="grid gap-1 text-[0.9375rem] text-soft">
      {calls.map((call) => (
        <Step key={call.toolCallId} call={call} active={state === 'running'} />
      ))}
      {thinking && (
        <li className="flex min-h-9 items-center gap-3">
          <Mark running className="w-4 flex-none" />
          {calls.length ? 'Reading the results' : 'Working out what to search'}
        </li>
      )}
    </ul>
  );
}
