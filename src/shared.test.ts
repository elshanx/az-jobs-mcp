import { rejects } from 'node:assert';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { request } from './shared.ts';

test('request stops when the site does not answer in time', async (t) => {
  const server = createServer(() => {}).listen(0, '127.0.0.1');
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;

  await rejects(request(`http://127.0.0.1:${port}`, {}, 50), { name: 'TimeoutError' });
});
