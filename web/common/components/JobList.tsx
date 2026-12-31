import type { Job } from '@/common/jobs/slim';
import { JobCard } from './JobCard';

interface JobListProps {
  jobs: Job[];
  label: string;
  namedUrls?: Set<string>;
}

export function JobList({ jobs, label, namedUrls }: JobListProps) {
  return (
    <ul aria-label={label} className="grid gap-2">
      {jobs.map((job) => (
        <JobCard key={job.slug} job={job} named={namedUrls?.has(job.url)} />
      ))}
    </ul>
  );
}
