export const DAILY_QUESTIONS = 3;
export const NETWORK_QUESTIONS = 10;
export const USAGE_COOKIE = 'az-jobs-questions';

export const today = (now = new Date()): string => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Baku' });

export function usedToday(cookie: string | undefined, day = today()): number {
  const [cookieDay, count] = cookie?.split(':') ?? [];
  const used = Number(count);
  return cookieDay === day && Number.isInteger(used) && used > 0 ? used : 0;
}

export const questionsLeft = (cookie: string | undefined, day = today()): number =>
  Math.max(0, DAILY_QUESTIONS - usedToday(cookie, day));

export const usageCookie = (used: number, day = today()): string =>
  `${USAGE_COOKIE}=${day}:${used}; Path=/; Max-Age=86400; HttpOnly; SameSite=Lax`;
