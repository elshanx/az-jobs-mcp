#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerGlorri } from './glorri/tools.ts';
import { registerJobsearchAz } from './jobsearch-az/tools.ts';
import { registerSmartjob } from './smartjob/tools.ts';
import { registerStaffy } from './staffy/tools.ts';

function createServer(): McpServer {
  const server = new McpServer({ name: 'az-jobs', version: '0.5.0' });
  registerJobsearchAz(server);
  registerGlorri(server);
  registerStaffy(server);
  registerSmartjob(server);
  return server;
}

void serveStdio(createServer);
