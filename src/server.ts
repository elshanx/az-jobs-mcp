import { McpServer } from '@modelcontextprotocol/server';
import { registerGlorri } from './glorri/tools.ts';
import { registerJobsearchAz } from './jobsearch-az/tools.ts';
import { registerSmartjob } from './smartjob/tools.ts';
import { registerStaffy } from './staffy/tools.ts';

const SITES = {
  'jobsearch.az': registerJobsearchAz,
  glorri: registerGlorri,
  staffy: registerStaffy,
  smartjob: registerSmartjob,
};

export type Site = keyof typeof SITES;

export const ALL_SITES = Object.keys(SITES) as Site[];

export function createServer(sites: Site[] = ALL_SITES): McpServer {
  const server = new McpServer({ name: 'az-jobs', version: '0.5.0' });
  for (const site of sites) SITES[site](server);
  return server;
}
