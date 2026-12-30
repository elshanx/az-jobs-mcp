import type { FoundJobs } from '@/common/chat/turns';
import { JobList } from './JobList';

interface JobResultsProps {
  found: FoundJobs;
  namedUrls?: Set<string>;
}

export function JobResults({ found: { jobs, unconfirmed }, namedUrls }: JobResultsProps) {
  return (
    <>
      {jobs.length > 0 && <JobList jobs={jobs} label="Jobs" namedUrls={namedUrls} />}
      {unconfirmed.length > 0 && (
        <>
          <p className="mt-5 mb-3 text-sm text-soft first:mt-0">
            These also match, but the site does not confirm that they are in this city.
          </p>
          <JobList jobs={unconfirmed} label="Jobs, city not confirmed" namedUrls={namedUrls} />
        </>
      )}
    </>
  );
}
