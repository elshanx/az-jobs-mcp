import { linksIn } from '@/common/chat/links';
import { foundJobs, textOf } from '@/common/chat/turns';
import type { ChatMessage } from '@/common/chat/types';
import type { SearchInput } from '@/common/jobs/jobs';
import { cityClaims, isInLanguage, linesWithoutLink, salaryClaims } from './claims';
import type { EvalQuestion } from './questions';

const MAX_WORDS = 110;
const NARROWING = ['region', 'job_type', 'position_level', 'posted_within', 'salary_range'] as const;

const matches = (input: SearchInput, expected: object): boolean =>
  Object.entries(expected).every(([key, value]) => {
    const actual = input[key as keyof SearchInput];
    return value instanceof RegExp ? value.test(String(actual ?? '')) : actual === value;
  });

function toolProblem(expected: EvalQuestion['tool'], searches: number, reads: number): string | false {
  if (expected === 'none') return searches + reads > 0 && 'called a tool it did not need';
  if (expected === 'read' && !reads) return 'did not read a listing';
  return !searches && 'did not search';
}

function unaskedFilters(inputs: SearchInput[], anyOf: object[] = []): string[] {
  const asked = new Set(anyOf.flatMap(Object.keys));
  return NARROWING.filter((name) => !asked.has(name) && inputs.length > 0 && inputs.every((input) => input[name]));
}

export function problemsIn({ tool, anyOf, answerLetters }: EvalQuestion, reply: ChatMessage): string[] {
  const inputs = reply.parts.flatMap((part) =>
    part.type === 'tool-jobsearch_az_search_jobs' ? [part.input as SearchInput] : [],
  );
  const reads = reply.parts.filter((part) => part.type === 'tool-jobsearch_az_get_job').length;
  const failed = reply.parts.filter((part) => 'state' in part && part.state === 'output-error').length;
  const text = textOf(reply);
  const { jobs, unconfirmed } = foundJobs(reply);
  const all = [...jobs, ...unconfirmed];
  const known = new Set(all.map(({ url }) => url));
  const unknown = linksIn(text).filter((url) => !known.has(url));
  const unlinked = linesWithoutLink(text, all).length;
  const wrongSalaries = salaryClaims(text, all);
  const unsureCities = cityClaims(text, unconfirmed).length;
  const unasked = tool === 'none' ? [] : unaskedFilters(inputs, anyOf);
  const filtersMatch = !anyOf || inputs.some((input) => anyOf.some((expected) => matches(input, expected)));
  const ownWords = text.replace(/\[[^\]]*\]\([^)]*\)/g, '');

  return [
    toolProblem(tool, inputs.length, reads),
    inputs.length > 0 && !filtersMatch && `filters do not match: ${JSON.stringify(inputs)}`,
    unasked.length > 0 && `filters the question did not ask for: ${unasked.join(', ')}`,
    failed > 0 && `${failed} tool calls failed`,
    !text && 'no answer text',
    unknown.length > 0 && `links the tools did not return: ${unknown.join(', ')}`,
    unlinked > 0 && `${unlinked} jobs named without a link`,
    wrongSalaries.length > 0 && `wrong salary claims: ${wrongSalaries.join('; ')}`,
    unsureCities > 0 && `${unsureCities} jobs without a warning that the city is not confirmed`,
    answerLetters !== undefined && !isInLanguage(ownWords, answerLetters) && 'answered in another language',
    text.split(/\s+/).length > MAX_WORDS && 'answer too long',
  ].filter((problem) => problem !== false);
}
