import type { Job } from '@/common/jobs/slim';

export function withoutRepeats(pages: Job[][]): Job[][] {
  const seen = new Set<string>();
  const isNew = ({ slug }: Job): boolean => seen.size < seen.add(slug).size;
  return pages.map((jobs) => {
    const fresh = jobs.filter(isNew);
    return fresh.length === jobs.length ? jobs : fresh;
  });
}
