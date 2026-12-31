import { tool } from 'ai';
import { z } from 'zod';
import { getJob, searchJobs } from '@/common/jobs/jobs';
import type { Job, SearchResult } from '@/common/jobs/slim';
import { answerLanguage } from './language';

const id = z.number().int().positive().optional();

const withSalary = (jobs: Job[], noSalary: string) => jobs.map((job) => ({ ...job, salary: job.salary ?? noSalary }));

function forModel({ jobs, city_not_confirmed: unconfirmed, ...rest }: SearchResult, question: string) {
  const { noSalary, noCity } = answerLanguage(question);
  return {
    ...rest,
    jobs: withSalary(jobs, noSalary),
    ...(unconfirmed && {
      city_not_confirmed: withSalary(unconfirmed, noSalary).map((job) => ({ ...job, city: noCity })),
    }),
  };
}

export const createTools = (question: string) => ({
  jobsearch_az_search_jobs: tool({
    description: 'Search open listings on jobsearch.az. Returns up to 8 listings, newest first.',
    inputSchema: z.object({
      query: z
        .string()
        .optional()
        .describe('1 to 3 words: a job title, skill or company. No city, date or work type here: use the filters'),
      type: z.enum(['job', 'internship', 'scholarship', 'tender', 'training']).optional(),
      region: id.describe('City id'),
      job_type: id.describe('Work type id'),
      position_level: id.describe('Level id'),
      posted_within: id.describe('Date id'),
      salary_range: id.describe('Salary id, in manat'),
      sort: id.describe('Sort id'),
      page: id,
    }),
    execute: (input) => searchJobs(input),
    toModelOutput: ({ output }) => ({ type: 'json', value: forModel(output, question) }),
  }),
  jobsearch_az_get_job: tool({
    description: 'Read one listing: requirements, category and deadline.',
    inputSchema: z.object({
      slug: z
        .string()
        .regex(/^[\w-]+$/)
        .describe('The last part of the listing url'),
    }),
    execute: ({ slug }) => getJob(slug),
  }),
});
