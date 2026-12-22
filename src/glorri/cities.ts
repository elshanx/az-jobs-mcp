interface City {
  id: string;
  name: string;
}

const ENGLISH_NAMES: Record<string, string> = {
  baku: 'baki',
  gabala: 'qebele',
  ganja: 'gence',
  guba: 'quba',
  khankendi: 'xankendi',
  khirdalan: 'xirdalan',
  lankaran: 'lenkeran',
  mingachevir: 'mingecevir',
  nakhchivan: 'naxcivan',
  shamakhi: 'samaxi',
  sheki: 'seki',
  shusha: 'susa',
  sumgait: 'sumqayit',
  sumgayit: 'sumqayit',
};

const plain = (name: string) =>
  name.trim().toLocaleLowerCase('az').replaceAll('ə', 'e').replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '');

export function findCityId(cities: City[], name: string): string {
  const wanted = ENGLISH_NAMES[plain(name)] ?? plain(name);
  const city = cities.find((c) => plain(c.name) === wanted);
  if (!city) throw new Error(`Unknown city "${name}". Known: ${cities.map((c) => c.name).join(', ')}`);
  return city.id;
}
