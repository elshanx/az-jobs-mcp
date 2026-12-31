const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
const UNFINISHED_LINK = /\[[^\]]*(?:\](?:\([^)]*)?)?$/;

export const linksIn = (markdown: string): string[] => [...markdown.matchAll(LINK)].map(([, , url]) => url ?? '');

export const withoutUnfinishedLink = (markdown: string): string => markdown.replace(UNFINISHED_LINK, '');
