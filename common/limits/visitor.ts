import { createHmac } from 'node:crypto';

const IP_HEADER = 'x-nf-client-connection-ip';

export function networkOf(ip: string): string {
  if (!ip.includes(':') || ip.includes('.')) return ip;
  const [start = ''] = ip.split('::');
  return [...start.split(':'), '0', '0', '0', '0'].slice(0, 4).join(':');
}

export const visitorId = (headers: Headers, secret: string): string =>
  createHmac('sha256', secret)
    .update(networkOf(headers.get(IP_HEADER) ?? 'unknown'))
    .digest('hex')
    .slice(0, 32);
