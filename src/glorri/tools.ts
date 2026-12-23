import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { annotations, input, langInput, safely, slug, type Lang } from '../shared.ts';
import { getJob, searchJobs } from './api.ts';
import { CATEGORIES, LEVELS, SORTS, TYPES } from './filters.ts';

const lang = langInput('Language of labels and page text');

export function registerGlorri(server: McpServer): void {
  server.registerTool(
    'glorri_search_jobs',
    {
      description:
        'Search jobs and internships on jobs.glorri.az (Azerbaijan hiring platform used by many large employers). Up to 18 results per call, newest first.',
      inputSchema: input({
        query: z
          .string()
          .optional()
          .describe(
            'Glorri matches the exact text in job titles and company names, not descriptions, e.g. "java". For a stack (frontend, backend, react, java...) the result has only jobs of that stack: the server reads unclear jobs to check. `not_checked` lists jobs it could not read. For other searches with fewer than 5 matches, `related` has jobs found by translated words. You can also browse a category',
          ),
        type: z
          .enum(TYPES)
          .optional()
          .describe('Employment type: fullTime, partTime, intern (internship), scholar (scholarship)...'),
        category: z.enum(CATEGORIES).optional().describe('Job category. IT is science-technology-engineering'),
        level: z.enum(LEVELS).optional().describe('Career level'),
        city: z.string().optional().describe('City in Azerbaijan, e.g. "Bakı" or "Baku", "Gəncə" or "Ganja"'),
        with_salary: z.boolean().optional().describe('Only jobs that show a salary'),
        sort: z.enum(SORTS).optional().describe('-date newest first (default), date oldest first, alphabet, -alphabet'),
        offset: z.number().int().nonnegative().optional().describe('Use next_offset from the previous result'),
        lang,
      }),
      annotations,
    },
    safely('glorri.az', searchJobs),
  );

  server.registerTool(
    'glorri_get_job',
    {
      description:
        'Get the full text of one Glorri job (pass company_slug and slug from glorri_search_jobs): description, duties, requirements, deadline and category.',
      inputSchema: input({
        company_slug: slug('barkodelectronics'),
        slug: slug('barkodelectronics-anbar-xidmet-iscisi-2948315'),
        lang,
      }),
      annotations,
    },
    safely('glorri.az', ({ company_slug, slug, lang }: { company_slug: string; slug: string; lang: Lang }) =>
      getJob(company_slug, slug, lang),
    ),
  );
}
