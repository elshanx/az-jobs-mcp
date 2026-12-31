import { NETWORK_QUESTIONS, today } from '@/common/chat/usage';
import { increment, sharedStore } from './counter';
import { visitorId } from './visitor';

const MCP_REQUESTS = 30;
const SEARCH_REQUESTS = 120;
const MINUTE = 60;
const DAY = 24 * 60 * MINUTE;

interface Limit {
  name: string;
  period: string | number;
  seconds: number;
  max: number;
}

async function isOverLimit(headers: Headers, { name, period, seconds, max }: Limit): Promise<boolean> {
  const store = sharedStore();
  if (!store) return false;
  try {
    const key = `az-jobs:${name}:${period}:${visitorId(headers, store.token)}`;
    return (await increment(store, key, seconds)) > max;
  } catch (error) {
    console.error('The shared limit did not run', error);
    return false;
  }
}

export const isOverQuestionLimit = (headers: Headers): Promise<boolean> =>
  isOverLimit(headers, { name: 'questions', period: today(), seconds: DAY, max: NETWORK_QUESTIONS });

const isOverMinuteLimit = (headers: Headers, name: string, max: number): Promise<boolean> =>
  isOverLimit(headers, { name, period: Math.floor(Date.now() / (MINUTE * 1_000)), seconds: MINUTE, max });

export const isOverMcpLimit = (headers: Headers): Promise<boolean> => isOverMinuteLimit(headers, 'mcp', MCP_REQUESTS);

export const isOverSearchLimit = (headers: Headers): Promise<boolean> =>
  isOverMinuteLimit(headers, 'search', SEARCH_REQUESTS);
