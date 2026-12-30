import Link from 'next/link';
import { JobResults } from '@/common/components/JobResults';
import { searchJobs, type SearchInput } from '@/common/jobs/jobs';
import { searchUrl } from '@/common/jobs/searchUrl';

const PAGE_SIZE = 50;

const load = (input: SearchInput) =>
  searchJobs(input, PAGE_SIZE).catch((error: unknown) => {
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

  const { jobs, more, city_not_confirmed: unconfirmed = [] } = result;
  if (!jobs.length && !unconfirmed.length) {
    return <p className="mt-8 text-soft">No jobs match. Try one word, the Azerbaijani job title, or fewer filters.</p>;
  }

  return (
    <section aria-label="Results" className="mt-8">
      <JobResults found={{ jobs, unconfirmed }} />
      {more && jobs.length > 0 && (
        <Link
          href={searchUrl({ ...input, page: (input.page ?? 1) + 1 })}
          className="button mt-5 bg-raised hover:bg-hover"
        >
          Next page
        </Link>
      )}
    </section>
  );
}
