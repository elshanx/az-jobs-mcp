import * as z from 'zod/v4';

export type Lang = 'az' | 'en' | 'ru';

export const langInput = (what: string) => z.enum(['az', 'en', 'ru']).default('en').describe(what);

export const slug = (example: string) =>
  z
    .string()
    .regex(/^[\w-]+$/, 'Use a slug from a search result: letters, digits, - and _ only')
    .describe(`Slug copied exactly from a search result (a changed slug can open a different page), e.g. "${example}"`);

export const request = (url: string | URL, headers: Record<string, string>, timeout = 15_000) =>
  fetch(url, { headers, signal: AbortSignal.timeout(timeout) });

export const annotations = { readOnlyHint: true, openWorldHint: true };

export const safely =
  <A>(run: (args: A) => Promise<unknown>) =>
  async (args: A) => {
    try {
      return { content: [{ type: 'text' as const, text: JSON.stringify(await run(args)) }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { content: [{ type: 'text' as const, text: message }], isError: true };
    }
  };

export const htmlToText = (html: string): string =>
  html
    .replace(/<(br|\/p|\/li|\/h\d|\/div)[^>]*>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
