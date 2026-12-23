import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { annotations, input, langInput, safely, slug, type Lang } from '../shared.ts';
import { CATEGORIES, getJob, searchJobs } from './api.ts';

const lang = langInput('Language of labels on the page');

export function registerStaffy(server: McpServer): void {
  server.registerTool(
    'staffy_search_jobs',
    {
      description:
        'Browse jobs on staffy.az (Azerbaijan), newest first, up to 20 per page, by category and city. There is NO text search: to find a role, pick its category (developers are in technology) and read the titles on each page.',
      inputSchema: input(
        {
          category: z.enum(CATEGORIES).optional().describe('Job category. IT is technology'),
          city: z
            .string()
            .regex(/^[a-z-]+$/, 'Use a lower case Latin city name, e.g. baku')
            .optional()
            .describe('City: baku, sumqayit, ganja, shirvan, shamakhi, shamkir, lankaran'),
          page: z.number().int().positive().optional().describe('Page number. Use next_page from the previous result'),
          lang,
        },
        'staffy.az has no text search: pick a category.',
      ),
      annotations,
    },
    safely('staffy.az', searchJobs),
  );

  server.registerTool(
    'staffy_get_job',
    {
      description: 'Get the full description, salary, deadline and company of one staffy.az job.',
      inputSchema: input({ slug: slug('it-ot-team-leader-D8D8t8'), lang }),
      annotations,
    },
    safely('staffy.az', ({ slug, lang }: { slug: string; lang: Lang }) => getJob(slug, lang)),
  );
}
