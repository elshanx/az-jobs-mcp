import { stackTerms, textFits, titleFits, type Stack } from './stack.ts';

interface Listed {
  slug: string;
  title: string;
}

interface Site<J> {
  search: (term: string) => Promise<J[]>;
  read: (job: J) => Promise<string>;
  titlesOnly: boolean;
}

const ENOUGH = 5;
const MAX_READS = 10;
const AT_ONCE = 2;

async function inGroups<T, R>(items: T[], run: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += AT_ONCE) {
    results.push(...(await Promise.all(items.slice(i, i + AT_ONCE).map(run))));
  }
  return results;
}

async function sort<J extends Listed>(jobs: J[], stack: Stack, read: Site<J>['read'], reads: number) {
  const unclear = jobs.filter((job) => titleFits(job.title, stack) === 'read');
  const checked = await inGroups(unclear.slice(0, reads), async (job) => {
    const text = await read(job).catch(() => null);
    return [job, text === null ? null : textFits(text, stack)] as const;
  });
  const answers = new Map<J, boolean | null>(checked);
  const fits = (job: J) => {
    const title = titleFits(job.title, stack);
    return title === 'read' ? (answers.get(job) ?? null) : title;
  };
  return { kept: jobs.filter((job) => fits(job) === true), unknown: jobs.filter((job) => fits(job) === null) };
}

export async function onlyStack<J extends Listed, P extends { jobs: J[] }>(
  page: P,
  stack: Stack,
  firstPage: boolean,
  { search, read, titlesOnly }: Site<J>,
) {
  const direct = await sort(page.jobs, stack, read, MAX_READS);
  let failed = 0;
  let extra: Awaited<ReturnType<typeof sort<J>>> = { kept: [], unknown: [] };
  if (firstPage && direct.kept.length < ENOUGH) {
    const found = await inGroups(stackTerms(stack, titlesOnly), (term) =>
      search(term).catch((): J[] => {
        failed++;
        return [];
      }),
    );
    const seen = new Set(page.jobs.map((job) => job.slug));
    const more = [...new Map(found.flat().map((job) => [job.slug, job])).values()].filter((job) => !seen.has(job.slug));
    extra = await sort(more, stack, read, MAX_READS);
  }
  const unknown = [...direct.unknown, ...extra.unknown];
  return {
    ...page,
    jobs: [...direct.kept, ...extra.kept],
    ...(unknown.length ? { not_checked: unknown.map(({ title, slug }) => ({ title, slug })) } : {}),
    ...(failed ? { warning: `${failed} extra searches failed, so some jobs can be missing.` } : {}),
  };
}
