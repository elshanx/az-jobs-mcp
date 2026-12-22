import { strictEqual, throws } from 'node:assert';
import { describe, test } from 'node:test';
import { findCityId } from './cities.ts';

const cities = ['Bakı', 'Gəncə', 'Sumqayıt', 'Lənkəran', 'Mingəçevir', 'Naxçıvan', 'Şəki', 'İmişli'].map((name) => ({
  id: name,
  name,
}));

describe('findCityId', () => {
  test('finds a city by its Azerbaijani name', () => {
    strictEqual(findCityId(cities, 'Gəncə'), 'Gəncə');
  });

  test('ignores case and spaces around the name', () => {
    strictEqual(findCityId(cities, '  BAKI '), 'Bakı');
  });

  for (const [name, expected] of [
    ['Baku', 'Bakı'],
    ['Ganja', 'Gəncə'],
    ['SUMGAIT', 'Sumqayıt'],
    ['Lankaran', 'Lənkəran'],
    ['Mingachevir', 'Mingəçevir'],
    ['Nakhchivan', 'Naxçıvan'],
    ['Sheki', 'Şəki'],
  ] as const) {
    test(`accepts the English name ${name}`, () => {
      strictEqual(findCityId(cities, name), expected);
    });
  }

  for (const [name, expected] of [
    ['Baki', 'Bakı'],
    ['Gence', 'Gəncə'],
    ['imisli', 'İmişli'],
  ] as const) {
    test(`accepts ${name} without Azerbaijani letters`, () => {
      strictEqual(findCityId(cities, name), expected);
    });
  }

  test('lists the known cities when the name is unknown', () => {
    throws(() => findCityId(cities, 'Paris'), /Unknown city "Paris"\. Known: Bakı, Gəncə/);
  });
});
