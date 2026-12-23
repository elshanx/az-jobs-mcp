import { plain } from './shared.ts';

type Side = 'frontend' | 'backend' | 'full-stack';

const ROLES: Record<Side, string[]> = {
  frontend: ['frontend', 'front-end', 'front end'],
  backend: ['backend', 'back-end', 'back end'],
  'full-stack': ['full-stack', 'full stack', 'fullstack'],
};

const TECHS: Record<Side, string[][]> = {
  frontend: [
    ['react', 'reactjs'],
    ['angular', 'angularjs'],
    ['vue', 'vuejs'],
    ['next.js', 'nextjs'],
    ['javascript'],
    ['typescript'],
  ],
  backend: [
    ['java'],
    ['.net', 'asp.net', 'dotnet', 'net developer'],
    ['c#', 'csharp'],
    ['python'],
    ['php'],
    ['node.js', 'nodejs', 'node'],
    ['golang', 'go developer'],
    ['laravel'],
    ['django'],
  ],
  'full-stack': [],
};

const ANY_DEVELOPER = ['developer', 'proqramçı', 'proqramlaşdır'];
const DEVELOPER_TITLES = [...ANY_DEVELOPER, 'программист', 'разработчик', 'software', 'web'];
const OTHER_TITLES = ['1c', '1с', 'sap'];
const SIDES = Object.keys(ROLES) as Side[];

const names = (text: string, word: string) => {
  const escaped = plain(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}+#])`, 'u').test(plain(text));
};
const namesAny = (text: string, words: string[]) => words.some((word) => names(text, word));
const sideWords = (side: Side) => [...ROLES[side], ...TECHS[side].flat()];
const strength = (text: string, side: Side) =>
  [ROLES[side], ...TECHS[side]].filter((words) => namesAny(text, words)).length;

export interface Stack {
  techs: string[][];
  sides: Side[];
}

export function findStack(query: string): Stack | null {
  const techs = SIDES.flatMap((side) => TECHS[side].filter((words) => namesAny(query, words)));
  const sides = SIDES.filter((side) => namesAny(query, sideWords(side)));
  return sides.length ? { techs, sides } : null;
}

export function stackTerms({ techs, sides }: Stack, titlesOnly: boolean): string[] {
  const roles = sides.flatMap((side) => ROLES[side]);
  return [...new Set([...techs.flat(), ...roles, ...(titlesOnly ? ANY_DEVELOPER : [])])];
}

export function titleFits(title: string, { techs, sides }: Stack): boolean | 'read' {
  if (techs.length && techs.every((words) => namesAny(title, words))) return true;
  if (namesAny(title, OTHER_TITLES)) return false;
  const named = SIDES.filter((side) => namesAny(title, sideWords(side)));
  if (!named.length && !DEVELOPER_TITLES.some((word) => plain(title).includes(plain(word)))) return false;
  if (techs.length) {
    const foreign = named.length > 0 && !named.some((side) => side === 'full-stack' || sides.includes(side));
    return foreign ? false : 'read';
  }
  if (!named.length) return 'read';
  return named.every((side) => sides.includes(side));
}

export function textFits(text: string, { techs, sides }: Stack): boolean {
  if (techs.length) return techs.every((words) => namesAny(text, words));
  const wanted = Math.max(...sides.map((side) => strength(text, side)));
  const others = SIDES.filter((side) => !sides.includes(side)).map((side) => strength(text, side));
  return wanted > Math.max(0, ...others);
}
