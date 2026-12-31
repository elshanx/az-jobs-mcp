import type { Job } from '@/common/jobs/slim';

interface JobCardProps {
  job: Job;
  named?: boolean;
}

export function JobCard({ job, named = false }: JobCardProps) {
  const { title, company, city, salary, posted, url } = job;
  const facts = [city, posted].filter(Boolean).join(', ');

  return (
    <li className="relative grid animate-arrive grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-0.5 rounded-[13px] bg-raised px-4.5 py-4 transition-colors duration-160 has-[a:hover]:bg-hover">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className={`${salary ? '' : 'col-span-2'} font-medium leading-snug wrap-anywhere after:absolute after:inset-0 after:rounded-[13px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-lit`}
      >
        {title}&nbsp;
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden="true"
          className="ml-1 inline w-2.5 text-soft"
        >
          <path d="M2 10 10 2M4 2h6v6" />
        </svg>
        <span className="sr-only"> (opens the post on jobsearch.az)</span>
      </a>
      {salary && <span className="text-right font-medium whitespace-nowrap text-lit">{salary}</span>}
      <span className="text-sm text-soft wrap-anywhere">{company ?? 'Company not shown'}</span>
      <span className="text-right text-sm whitespace-nowrap text-soft">{facts}</span>
      {named && <span className="col-span-2 mt-1 text-sm text-lit">Named in the answer</span>}
    </li>
  );
}
