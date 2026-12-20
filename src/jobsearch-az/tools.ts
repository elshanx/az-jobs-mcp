import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { getCompany, listFilters, listTree, searchCompanies } from './catalog.ts';
import { annotations, safely } from '../shared.ts';
import type { Lang } from './client.ts';
import { getJob, LISTING_TYPES, searchJobs, type ListingType } from './jobs.ts';

const lang = z.enum(['az', 'en', 'ru']).default('en').describe('Language of titles and descriptions');
const id = (what: string) => z.number().int().positive().optional().describe(what);
const page = z.number().int().positive().optional().describe('Page number. Use next_page from the previous result');
const slug = (example: string) => z.string().min(1).describe(`Slug or id from a search result, e.g. "${example}"`);
const listingTypes = Object.keys(LISTING_TYPES) as [ListingType, ...ListingType[]];
export function registerJobsearchAz(server: McpServer): void {
  server.registerTool(
    'jobsearch_az_search_jobs',
    {
      description:
        'Search jobs, internship programs, trainings, scholarships and tenders on jobsearch.az (Azerbaijan). 50 results per page, VIP and newest first. Each filter takes one id: get region, job type, level, date, salary and sort ids from jobsearch_az_list_filters, category ids from jobsearch_az_list_categories, industry ids from jobsearch_az_list_industries, company ids from jobsearch_az_search_companies.',
      inputSchema: z.object({
        query: z.string().optional().describe('Free-text search, e.g. "react developer"'),
        type: z.enum(listingTypes).optional().describe('Listing type. Default: all'),
        region: id('Region (city) id'),
        category: id('Parent category id'),
        subcategory: id('Subcategory id (a child of a category)'),
        industry: id('Parent industry id'),
        sub_industry: id('Sub-industry id (a child of an industry)'),
        company: id('Company id'),
        job_type: id('Job type id (full time, part time, remote...)'),
        position_level: id('Position level id (intern, specialist, manager...)'),
        posted_within: id('Posted date id (1 day, 3 days, 1 week...)'),
        salary_range: id('Salary range id'),
        sort: id('Sort id (by salary, title, company, most viewed)'),
        page,
        lang,
      }),
      annotations,
    },
    safely(searchJobs),
  );

  server.registerTool(
    'jobsearch_az_get_job',
    {
      description: 'Get the full description, deadline, contacts, apply link and similar jobs of one listing.',
      inputSchema: z.object({ slug: slug('company-administrator-koordinator-baku-2098'), lang }),
      annotations,
    },
    safely(({ slug, lang }: { slug: string; lang: Lang }) => getJob(slug, lang)),
  );

  server.registerTool(
    'jobsearch_az_list_filters',
    {
      description:
        'List the ids search_jobs takes: all regions (cities) of Azerbaijan with open job counts, job types, position levels, posted dates, salary ranges and sort orders.',
      inputSchema: z.object({ lang }),
      annotations,
    },
    safely(({ lang }: { lang: Lang }) => listFilters(lang)),
  );

  server.registerTool(
    'jobsearch_az_list_categories',
    {
      description: 'List all job categories and their subcategories (children), with ids and open job counts.',
      inputSchema: z.object({ lang }),
      annotations,
    },
    safely(({ lang }: { lang: Lang }) => listTree('categories', lang)),
  );

  server.registerTool(
    'jobsearch_az_list_industries',
    {
      description: 'List all company industries and their sub-industries (children), with ids and open job counts.',
      inputSchema: z.object({ lang }),
      annotations,
    },
    safely(({ lang }: { lang: Lang }) => listTree('industries', lang)),
  );

  server.registerTool(
    'jobsearch_az_search_companies',
    {
      description:
        'Search the companies that post on jobsearch.az by name. Empty query lists all companies, 50 per page.',
      inputSchema: z.object({ query: z.string().optional().describe('Company name, e.g. "pasha"'), page, lang }),
      annotations,
    },
    safely(({ query, page, lang }: { query?: string; page?: number; lang: Lang }) =>
      searchCompanies(lang, query, page),
    ),
  );

  server.registerTool(
    'jobsearch_az_get_company',
    {
      description: 'Get a company profile (about, industries, contacts, websites) and its open jobs, 50 per page.',
      inputSchema: z.object({ slug: slug('pasha-bank-7'), page, lang }),
      annotations,
    },
    safely(({ slug, page, lang }: { slug: string; page?: number; lang: Lang }) => getCompany(slug, lang, page)),
  );
}
