import * as z from 'zod/v4';

export type Lang = 'az' | 'en' | 'ru';

export const langInput = (what: string) => z.enum(['az', 'en', 'ru']).default('en').describe(what);

export const slug = (example: string) =>
  z
    .string()
    .regex(/^[\w-]+$/, 'Use a slug from a search result: letters, digits, - and _ only')
    .describe(`Slug copied exactly from a search result (a changed slug can open a different page), e.g. "${example}"`);

export async function request(url: string | URL, headers: Record<string, string>, timeout = 15_000) {
  const { host } = new URL(url);
  try {
    return await fetch(url, { headers, signal: AbortSignal.timeout(timeout) });
  } catch (cause) {
    const slow = cause instanceof Error && cause.name === 'TimeoutError';
    const problem = slow ? `did not answer in ${timeout / 1000} seconds` : 'could not be reached';
    throw new Error(`${host} ${problem}. Try again later.`, { cause });
  }
}

export const unreadable = (site: string) =>
  `${site} sent an answer this server cannot read. The site may be down or may have changed. This does not mean there are no jobs.`;

export const input = <S extends z.ZodRawShape>(shape: S, hint = '') =>
  z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys' ? `Unknown input: ${issue.keys.join(', ')}. ${hint}`.trim() : undefined,
  });

export const annotations = { readOnlyHint: true, openWorldHint: true };

export const safely =
  <A>(site: string, run: (args: A) => Promise<unknown>) =>
  async (args: A) => {
    try {
      return { content: [{ type: 'text' as const, text: JSON.stringify(await run(args)) }] };
    } catch (error) {
      const broken = error instanceof TypeError || error instanceof SyntaxError;
      const message = broken ? unreadable(site) : error instanceof Error ? error.message : String(error);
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
