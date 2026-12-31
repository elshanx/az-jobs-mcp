import Link from 'next/link';
import type { FallbackNotice, FallbackReason } from '@/common/chat/types';
import { DAILY_QUESTIONS, NETWORK_QUESTIONS } from '@/common/chat/usage';
import { searchUrl } from '@/common/jobs/searchUrl';

const REASONS: Record<FallbackReason, string> = {
  no_key: 'AI answers are off because no model key is set.',
  visitor_limit: `You have used your ${DAILY_QUESTIONS} AI questions for today. You get new ones at midnight, Baku time.`,
  network_limit: `People on your network have used its ${NETWORK_QUESTIONS} AI questions for today. You get new ones at midnight, Baku time.`,
  model_quota: 'This app runs on a free AI plan, and its quota is used up for now. Try the AI again later.',
};

export function Fallback({ notice: { reason, ...input } }: { notice: FallbackNotice }) {
  return (
    <div className="grid gap-2">
      <p className="font-medium">{REASONS[reason]}</p>
      <p className="text-soft">
        {input.query ? `Here is a normal search for “${input.query}” instead. ` : 'Here is a normal search instead. '}
        <Link
          href={searchUrl(input)}
          className="text-ink underline decoration-lit underline-offset-4 transition-colors duration-160 hover:text-lit"
        >
          Change the words or filters
        </Link>
      </p>
    </div>
  );
}
