import type { RecordingSummary } from '@/common/chat/recordings';
import { formatDay } from '@/common/utils/formatDay';

interface ExamplesProps {
  recordings: RecordingSummary[];
  onReplay: (id: string, question: string) => void;
}

export function Examples({ recordings, onReplay }: ExamplesProps) {
  if (!recordings.length) return null;

  return (
    <div className="border-t border-edge p-2">
      <h2 className="px-3.5 pt-2 pb-1 text-sm text-soft">Recorded examples: real answers, saved with their date</h2>
      <ul>
        {recordings.map(({ id, question, recordedAt }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onReplay(id, question)}
              className="flex min-h-12 w-full items-baseline justify-between gap-5 rounded-[10px] px-3.5 py-2.5 text-left transition-colors duration-160 hover:bg-raised focus-visible:-outline-offset-2"
            >
              <span>{question}</span>
              <span className="flex-none text-sm text-soft max-sm:sr-only">Recorded {formatDay(recordedAt)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
