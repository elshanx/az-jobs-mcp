import { createMCPClient } from '@ai-sdk/mcp';
import { cached } from './cache';
import { mcpHandler } from './handler';

const MINUTE = 60_000;

const inProcess: typeof fetch = (input, init) => mcpHandler.fetch(new Request(input, init));

async function request(name: string, args: Record<string, unknown>): Promise<unknown> {
  const client = await createMCPClient({
    transport: { type: 'http', url: 'http://az-jobs.internal/api/mcp', fetch: inProcess },
  });
  try {
    const result = await client.callTool({ name, arguments: args });
    const content = 'content' in result && Array.isArray(result.content) ? result.content : [];
    const text = content.map((part) => ('text' in part ? part.text : '')).join('');
    if ('isError' in result && result.isError) throw new Error(text);
    return JSON.parse(text);
  } finally {
    await client.close();
  }
}

export const callTool = (name: string, args: Record<string, unknown> = {}, minutes = 5): Promise<unknown> =>
  cached(`${name} ${JSON.stringify(args)}`, minutes * MINUTE, () => request(name, args));
