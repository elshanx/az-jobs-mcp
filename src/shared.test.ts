import { match, rejects } from 'node:assert';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { request, safely } from './shared.ts';

test('request stops when the site does not answer in time', async (t) => {
  const server = createServer(() => {}).listen(0, '127.0.0.1');
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;

  await rejects(request(`http://127.0.0.1:${port}`, {}, 50), /127\.0\.0\.1:\d+ did not answer in 0\.05 seconds/);
});

test('a broken answer names the site and does not read as no jobs', async () => {
  const tool = safely('example.az', async () => (null as unknown as { jobs: string[] }).jobs);

  const result = await tool({});

  match(result.content[0]?.text ?? '', /example\.az sent an answer this server cannot read/);
});
