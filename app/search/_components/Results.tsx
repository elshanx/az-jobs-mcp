import { listJobs, type SearchInput } from '@/common/jobs/jobs';
import { JobFeed } from './JobFeed';

const load = (input: SearchInput) =>
  listJobs(input).catch((error: unknown) => {
    console.error(error);
    return null;
  });

export async function Results({ input }: { input: SearchInput }) {
  const result = await load(input);

  if (!result) {
    return (
      <p role="alert" className="mt-8 text-bad">
        jobsearch.az did not answer. This does not mean there are no jobs. Wait a minute, then search again.
      </p>
    );
  }

  const { jobs, city_not_confirmed: unconfirmed = [] } = result;
  if (!jobs.length && !unconfirmed.length) {
    return <p className="mt-8 text-soft">No jobs match. Try one word, the Azerbaijani job title, or fewer filters.</p>;
  }

  return <JobFeed input={input} initial={result} />;
}
