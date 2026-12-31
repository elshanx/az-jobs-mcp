import { memo } from 'react';
import { JobList } from '@/common/components/JobList';
import type { Job } from '@/common/jobs/slim';

const CARD_HEIGHT = 86;

interface FeedPageProps {
  jobs: Job[];
  label: string;
}

export const FeedPage = memo(function FeedPage({ jobs, label }: FeedPageProps) {
  return (
    <div
      className="[content-visibility:auto] [&_li]:animate-none"
      style={{ containIntrinsicSize: `auto none auto ${jobs.length * CARD_HEIGHT}px` }}
    >
      <JobList jobs={jobs} label={label} />
    </div>
  );
});
