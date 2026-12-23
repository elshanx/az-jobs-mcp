const SPELLINGS = [
  ['frontend', 'front-end', 'front end'],
  ['backend', 'back-end', 'back end'],
  ['full-stack', 'full stack', 'fullstack'],
];

const TRANSLATIONS = [
  ['developer', 'proqramçı', 'proqramlaşdırma', 'программист', 'разработчик'],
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

const FRONTEND = ['frontend', 'front-end', 'full-stack', 'javascript', 'developer'];
const BACKEND = ['backend', 'back-end', 'developer'];

const BROADER: Record<string, string[]> = {
  react: FRONTEND,
  reactjs: FRONTEND,
  vue: FRONTEND,
  angular: FRONTEND,
  javascript: FRONTEND,
  typescript: FRONTEND,
  frontend: ['javascript', 'full-stack', 'developer'],
  backend: ['full-stack', 'developer'],
  'node.js': BACKEND,
  java: BACKEND,
  python: BACKEND,
  php: BACKEND,
  '.net': BACKEND,
  'c#': BACKEND,
};

const MAX_TERMS = 8;
const ENOUGH = 5;
const MAX_JOBS = 18;

const has = (query: string, word: string) => ` ${query} `.includes(` ${word} `);

export function relatedTerms(query: string): string[] {
  const text = query.trim().toLowerCase().replaceAll('i̇', 'i').replace(/\s+/g, ' ');
  const spellings = SPELLINGS.flatMap((group) => {
    const used = group.find((word) => has(text, word));
    return used ? group.map((word) => text.replace(used, word)) : [];
  });
  const words = text.split(' ');
  const translations = (terms: string[]) =>
    TRANSLATIONS.filter((group) => group.some((word) => terms.includes(word))).flat();
  const broader = words.flatMap((word) => BROADER[word] ?? []);
  const single = words.length > 1 ? words.filter((word) => word.length > 2) : [];
  const all = [...spellings, ...translations([text, ...words]), ...single, ...broader, ...translations(broader)];
  return [...new Set(all)].filter((term) => term !== text).slice(0, MAX_TERMS);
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
  const note = `Few exact matches. These jobs matched related words, so read a job before you say it fits "${query}".`;
  return { ...page, related: { note, searched, jobs } };
}
