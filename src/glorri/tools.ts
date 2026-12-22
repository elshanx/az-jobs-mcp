import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { annotations, safely, slug } from '../shared.ts';
import { CATEGORIES, getJob, LEVELS, searchJobs, SORTS, TYPES, type Lang } from './api.ts';

const lang = z.enum(['az', 'en', 'ru']).default('en').describe('Language of labels and page text');

export function registerGlorri(server: McpServer): void {
  server.registerTool(
    'glorri_search_jobs',
    {
      description:
        'Search jobs and internships on jobs.glorri.az (Azerbaijan hiring platform used by many large employers). Up to 18 results per call, newest first.',
      inputSchema: z.object({
        query: z
          .string()
          .optional()
          .describe(
            'Matches the exact text in job titles and company names, not descriptions, e.g. "java". A total of 0 does not prove there are no such jobs: use one word, try other spellings (front-end, frontend) or browse a category',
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
    safely(searchJobs),
  );

  server.registerTool(
    'glorri_get_job',
    {
      description:
        'Get the full text of one Glorri job (pass company_slug and slug from glorri_search_jobs): description, duties, requirements, deadline and category.',
      inputSchema: z.object({
        company_slug: slug('barkodelectronics'),
        slug: slug('barkodelectronics-anbar-xidmet-iscisi-2948315'),
        lang,
      }),
      annotations,
    },
    safely(({ company_slug, slug, lang }: { company_slug: string; slug: string; lang: Lang }) =>
      getJob(company_slug, slug, lang),
    ),
  );
}
