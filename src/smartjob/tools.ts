import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { annotations, input, safely, slug } from '../shared.ts';
import { getJob, searchJobs } from './api.ts';

const hint = 'smartjob.az has only query and offset. Its pages are only in Azerbaijani.';

export function registerSmartjob(server: McpServer): void {
  server.registerTool(
    'smartjob_search_jobs',
    {
      description:
        'Search all open jobs on smartjob.az (Azerbaijan) by job title and company, 20 per call, newest first. Only the newest 100 jobs have a company, location and salary. For older jobs, title_from_link is true: the title comes from the link without Azerbaijani letters, so call smartjob_get_job for the details.',
      inputSchema: input(
        {
          query: z
            .string()
            .optional()
            .describe(
              'Words in the job title, e.g. "mühasib". Company names match only for the newest 100 jobs. For a stack (frontend, backend, react, java...) the result has only jobs of that stack, and `not_checked` lists jobs the server could not read. Empty lists all jobs',
            ),
          offset: z.number().int().nonnegative().optional().describe('Use next_offset from the previous result'),
        },
        hint,
      ),
      annotations,
    },
    safely('smartjob.az', searchJobs),
  );

  server.registerTool(
    'smartjob_get_job',
    {
      description:
        'Get the full description, company, deadline, conditions (salary, schedule, experience, education) and apply link of one smartjob.az job. If apply_link is null, apply on the job page.',
      inputSchema: input({ slug: slug('grc-intern-my05dzim') }, hint),
      annotations,
    },
    safely('smartjob.az', ({ slug }: { slug: string }) => getJob(slug)),
  );
}
