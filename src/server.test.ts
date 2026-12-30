import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { createServer, type Site } from './server.ts';

async function toolNames(sites?: Site[]): Promise<string[]> {
  const handler = createMcpHandler(() => createServer(sites));
  const response = await handler.fetch(
    new Request('http://localhost/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    }),
  );
  const text = await response.text();
  const body = JSON.parse(text.match(/^data: (.*)$/m)?.[1] ?? text) as { result: { tools: { name: string }[] } };
  return body.result.tools.map((tool) => tool.name);
}

test('serves the tools of every site over HTTP by default', async () => {
  const names = await toolNames();

  assert.equal(names.length, 13);
});

test('serves only the chosen site', async () => {
  const names = await toolNames(['jobsearch.az']);

  assert.equal(names.length, 7);
  assert.ok(names.every((name) => name.startsWith('jobsearch_az_')));
});
