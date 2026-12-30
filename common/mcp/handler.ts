import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer } from 'az-jobs-mcp';

export const mcpHandler = createMcpHandler(() => createServer(['jobsearch.az']));
