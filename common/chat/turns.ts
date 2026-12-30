import type { Job } from '@/common/jobs/slim';
import type { ChatMessage, Exchange } from './types';

const HISTORY = 5;
const MAX_CONTENT = 2_000;

export interface Turn {
  id: string;
  question: string;
  reply?: ChatMessage;
}

export interface FoundJobs {
  jobs: Job[];
  unconfirmed: Job[];
}

export const textOf = (message?: ChatMessage): string =>
  message?.parts
    .map((part) => (part.type === 'text' ? part.text : ''))
    .filter(Boolean)
    .join('\n\n') ?? '';

export function toTurns(messages: ChatMessage[]): Turn[] {
  return messages.flatMap((message, index) => {
    if (message.role !== 'user') return [];
    const next = messages[index + 1];
    return [{ id: message.id, question: textOf(message), reply: next?.role === 'assistant' ? next : undefined }];
  });
}

export const toHistory = (messages: ChatMessage[]): Exchange[] =>
  messages
    .flatMap((message): Exchange[] => {
      const content = textOf(message).slice(0, MAX_CONTENT);
      return content && message.role !== 'system' ? [{ role: message.role, content }] : [];
    })
    .slice(-HISTORY);

const bySlug = (jobs: Job[]): Map<string, Job> => new Map(jobs.map((job) => [job.slug, job]));

export function foundJobs(reply?: ChatMessage): FoundJobs {
  const outputs = (reply?.parts ?? []).flatMap((part) =>
    part.type === 'tool-jobsearch_az_search_jobs' && part.state === 'output-available' ? [part.output] : [],
  );
  const read = (reply?.parts ?? []).flatMap((part) =>
    part.type === 'tool-jobsearch_az_get_job' && part.state === 'output-available' ? [part.output] : [],
  );
  const jobs = bySlug([...read, ...outputs.flatMap((output) => output.jobs)]);
  const unconfirmed = bySlug(outputs.flatMap((output) => output.city_not_confirmed ?? []));
  return { jobs: [...jobs.values()], unconfirmed: [...unconfirmed.values()].filter(({ slug }) => !jobs.has(slug)) };
}
