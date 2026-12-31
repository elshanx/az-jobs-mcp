import { expect, test } from 'vitest';
import { networkOf, visitorId } from './visitor';

test.each([
  ['5.191.0.7', '5.191.0.7'],
  ['2001:db8:1:2:3:4:5:6', '2001:db8:1:2'],
  ['2001:db8:1:2::9', '2001:db8:1:2'],
  ['2001:db8::9', '2001:db8:0:0'],
  ['::ffff:5.191.0.7', '::ffff:5.191.0.7'],
])('the network of %s is %s', (ip, network) => {
  expect(networkOf(ip)).toBe(network);
});

test('never exposes the address in the id', () => {
  const headers = new Headers({ 'x-nf-client-connection-ip': '5.191.0.7' });

  expect(visitorId(headers, 'secret')).toMatch(/^[\da-f]{32}$/);
  expect(visitorId(headers, 'secret')).not.toBe(visitorId(headers, 'other'));
});
