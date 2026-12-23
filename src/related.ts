const TRANSLATIONS = [
  ['developer', 'proqramçı', 'программист', 'proqramlaşdırma', 'разработчик'],
  ['accountant', 'mühasib', 'бухгалтер'],
  ['driver', 'sürücü', 'водитель'],
  ['designer', 'dizayner', 'дизайнер'],
  ['sales', 'satış', 'продаж'],
  ['marketing', 'marketinq', 'маркетинг'],
  ['lawyer', 'hüquqşünas', 'юрист'],
  ['teacher', 'müəllim', 'учитель'],
  ['engineer', 'mühəndis', 'инженер'],
  ['manager', 'menecer', 'менеджер'],
  ['analyst', 'analitik', 'аналитик'],
  ['cashier', 'kassir', 'кассир'],
  ['courier', 'kuryer', 'курьер'],
  ['intern', 'təcrübəçi', 'стажер'],
];

const ENOUGH = 5;
const MAX_JOBS = 18;

export function relatedTerms(query: string): string[] {
  const text = query.trim().toLowerCase().replaceAll('i̇', 'i').replace(/\s+/g, ' ');
  const words = text.split(' ').map((word) => TRANSLATIONS.find((group) => group.includes(word)) ?? [word]);
  const versions = Math.max(...words.map((group) => group.length));
  const phrases = Array.from({ length: versions }, (_, i) => words.map((group) => group[i] ?? group[0]).join(' '));
  return [...new Set(phrases)].filter((phrase) => phrase !== text);
}

interface Related<J> {
  note: string;
  searched: string[];
  jobs: (J & { matched_by: string })[];
}

export async function withRelated<J extends { slug: string }, P extends { jobs: J[] }>(
  page: P,
  query: string,
  search: (term: string) => Promise<J[]>,
): Promise<P & { related?: Related<J> }> {
  if (page.jobs.length >= ENOUGH) return page;
  const seen = new Set(page.jobs.map((job) => job.slug));
  const searched: string[] = [];
  const jobs: Related<J>['jobs'] = [];
  for (const term of relatedTerms(query)) {
    if (jobs.length >= MAX_JOBS) break;
    const found = await search(term).catch(() => []);
    searched.push(term);
    for (const job of found) {
      if (seen.has(job.slug) || jobs.length >= MAX_JOBS) continue;
      seen.add(job.slug);
      jobs.push({ ...job, matched_by: term });
    }
  }
  if (!jobs.length) return page;
  const note = `Few exact matches. These jobs matched "${query}" in another language.`;
  return { ...page, related: { note, searched, jobs } };
}
