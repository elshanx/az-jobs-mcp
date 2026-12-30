import { linksIn } from '@/common/chat/links';
import { foundJobs, textOf } from '@/common/chat/turns';
import type { ChatMessage } from '@/common/chat/types';
import type { SearchInput } from '@/common/jobs/jobs';
import type { EvalQuestion } from './questions';

const MAX_WORDS = 110;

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

export function problemsIn({ tool, anyOf }: EvalQuestion, reply: ChatMessage): string[] {
  const inputs = reply.parts.flatMap((part) =>
    part.type === 'tool-jobsearch_az_search_jobs' ? [part.input as SearchInput] : [],
  );
  const reads = reply.parts.filter((part) => part.type === 'tool-jobsearch_az_get_job').length;
  const failed = reply.parts.filter((part) => 'state' in part && part.state === 'output-error').length;
  const text = textOf(reply);
  const { jobs, unconfirmed } = foundJobs(reply);
  const known = new Set([...jobs, ...unconfirmed].map(({ url }) => url));
  const unknown = linksIn(text).filter((url) => !known.has(url));
  const unlinked = text.split('\n').filter((line) => /^\s*(?:[-*]|\d+\.)\s/.test(line) && !linksIn(line).length);
  const filtersMatch = !anyOf || inputs.some((input) => anyOf.some((expected) => matches(input, expected)));

  return [
    toolProblem(tool, inputs.length, reads),
    inputs.length > 0 && !filtersMatch && `filters do not match: ${JSON.stringify(inputs)}`,
    failed > 0 && `${failed} tool calls failed`,
    !text && 'no answer text',
    unknown.length > 0 && `links the tools did not return: ${unknown.join(', ')}`,
    tool === 'search' && unlinked.length > 0 && `${unlinked.length} list items without a link`,
    text.split(/\s+/).length > MAX_WORDS && 'answer too long',
  ].filter((problem) => problem !== false);
}
