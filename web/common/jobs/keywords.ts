import type { Option } from './schemas';
import type { SearchInput } from './jobs';

const FILLER = new Set(
  `a about all am an and any are as at available be can could do does find for from get give good hello hi hiring how i im in
  is it job jobs latest list looking lot me my near need new now of on open opening openings or pay paying please position positions
  role roles search show some that the there these this to vacancies vacancy want was week what where which who with work you
  bu də da elan elanları hansı iş işi işlər mənə tap üçün vakansiya vakansiyalar vakansiyaları var və`.split(/\s+/),
);

const CITY_NAMES: Record<string, string> = { ganja: 'gence', lankaran: 'lenkeran', sheki: 'seki', gabala: 'qebele' };

const plain = (text: string): string =>
  text
    .toLocaleLowerCase('en')
    .replaceAll('ə', 'e')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/^baku$/, 'baki');

const cityKey = (word: string): string => {
  const key = plain(word).replace(/(da|de)$/, '');
  return CITY_NAMES[key] ?? key;
};

export function toKeywords(question: string, cities: Option[]): SearchInput {
  const byName = new Map(cities.map(({ id, title }) => [cityKey(title), id]));
  const words = question.match(/[\p{L}\p{M}\d+#.]+/gu)?.map((word) => word.replace(/^\.+|\.+$/g, '')) ?? [];
  const region = words.map((word) => byName.get(cityKey(word))).find(Boolean);
  const query = words
    .filter((word) => word && !FILLER.has(word.toLocaleLowerCase('en')) && !byName.has(cityKey(word)))
    .join(' ');
  return { ...(query && { query }), ...(region && { region }) };
}
