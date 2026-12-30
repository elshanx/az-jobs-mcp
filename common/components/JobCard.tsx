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
        className="font-medium leading-snug wrap-anywhere after:absolute after:inset-0 after:rounded-[13px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-lit"
      >
        {title}
        <span className="sr-only"> (opens the post on jobsearch.az)</span>
      </a>
      <span className="text-right font-medium whitespace-nowrap text-lit">{salary}</span>
      <span className="text-sm text-soft wrap-anywhere">{company ?? 'Company not shown'}</span>
      <span className="text-right text-sm whitespace-nowrap text-soft">{facts}</span>
      {named && <span className="col-span-2 mt-1 text-sm text-lit">Named in the answer</span>}
    </li>
  );
}
