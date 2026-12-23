import { htmlToText } from './shared.ts';

interface JobPosting {
  '@type': string;
  title: string;
  description: string;
  datePosted: string;
  validThrough?: string;
  url: string;
  hiringOrganization?: { name: string };
  jobLocation?: { address: { addressLocality?: string } }[];
  baseSalary?: { currency: string; value: { value?: number; minValue?: number; maxValue?: number; unitText: string } };
}

export function readJobPosting(html: string) {
  const job = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => JSON.parse(m[1] ?? '') as JobPosting | JobPosting[])
    .find((data) => data['@type'] === 'JobPosting');
  if (!job) return null;
  const salary = job.baseSalary;
  return {
    title: job.title,
    company: job.hiringOrganization?.name ?? null,
    locations: (job.jobLocation ?? []).flatMap((place) => place.address.addressLocality ?? []),
    salary: salary
      ? {
          min: salary.value.minValue ?? salary.value.value ?? null,
          max: salary.value.maxValue ?? salary.value.value ?? null,
          currency: salary.currency,
          per: salary.value.unitText.toLowerCase(),
        }
      : null,
    posted: job.datePosted.slice(0, 10),
    deadline: job.validThrough?.slice(0, 10) ?? null,
    description: htmlToText(job.description),
    url: job.url,
  };
}
