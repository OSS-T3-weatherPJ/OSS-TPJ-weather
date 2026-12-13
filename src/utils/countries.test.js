import { describe, expect, it } from 'vitest';
import {
  COUNTRIES,
  MAX_COUNTRY_RESULTS,
  POPULAR_COUNTRY_CODES,
  findCountry,
  findCountryByName,
  searchCountries,
} from './countries';

const codes = (countries) => countries.map((country) => country.code);

describe('COUNTRIES', () => {
  it('나라마다 코드, 한국어 이름, 영어 이름이 있고 코드는 겹치지 않는다', () => {
    expect(COUNTRIES.length).toBeGreaterThanOrEqual(249);
    expect(new Set(codes(COUNTRIES)).size).toBe(COUNTRIES.length);
    for (const country of COUNTRIES) {
      expect(country.name).not.toBe(country.code);
      expect(country.englishName).not.toBe(country.code);
    }
  });

  it('한국어 이름 가나다순이다', () => {
    const names = COUNTRIES.map((country) => country.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'ko')));
  });

  it('괄호가 붙은 이름은 괄호 앞까지만 쓴다', () => {
    expect(findCountry('HK').name).toBe('홍콩');
    expect(findCountry('MO').name).toBe('마카오');
  });
});

describe('findCountry', () => {
  it('코드로 나라를 찾고, 소문자도 받는다', () => {
    expect(findCountry('JP')).toEqual({
      code: 'JP',
      name: '일본',
      englishName: 'Japan',
    });
    expect(findCountry('kr').name).toBe('대한민국');
  });

  it('없는 코드나 빈 값이면 null이다', () => {
    expect(findCountry('ZZ')).toBeNull();
    expect(findCountry('')).toBeNull();
    expect(findCountry(undefined)).toBeNull();
  });
});

describe('findCountryByName', () => {
  it('검색 서비스가 준 한국어 나라 이름으로 나라를 찾는다', () => {
    expect(findCountryByName('대한민국').code).toBe('KR');
    expect(findCountryByName('일본').code).toBe('JP');
    expect(findCountryByName('홍콩').code).toBe('HK');
    expect(findCountryByName('홍콩(중국 특별행정구)').code).toBe('HK');
  });

  it('못 찾으면 null이다', () => {
    expect(findCountryByName('없는 나라')).toBeNull();
    expect(findCountryByName('')).toBeNull();
    expect(findCountryByName(null)).toBeNull();
  });
});

describe('searchCountries', () => {
  it('입력이 비어 있으면 자주 가는 나라를 순서대로 보여준다', () => {
    expect(codes(searchCountries(''))).toEqual(
      POPULAR_COUNTRY_CODES.slice(0, MAX_COUNTRY_RESULTS),
    );
    expect(codes(searchCountries('   '))[0]).toBe('KR');
  });

  it('한국어 이름, 영어 이름(대소문자 무시), 코드로 찾는다', () => {
    expect(codes(searchCountries('일본'))).toEqual(['JP']);
    expect(codes(searchCountries('JAPAN'))).toEqual(['JP']);
    expect(codes(searchCountries('jp'))[0]).toBe('JP');
  });

  it('흔히 쓰는 다른 이름(별칭)으로도 찾는다', () => {
    expect(codes(searchCountries('한국'))).toEqual(['KR']);
    expect(codes(searchCountries('터키'))).toEqual(['TR']);
    expect(codes(searchCountries('usa'))).toEqual(['US']);
    expect(codes(searchCountries('uk'))[0]).toBe('GB');
  });

  it('띄어쓰기와 하이픈은 무시한다', () => {
    expect(codes(searchCountries('바티칸시국'))).toEqual(['VA']);
    expect(codes(searchCountries('congo brazzaville'))).toEqual(['CG']);
  });

  it('이름이 입력으로 시작하는 나라가 먼저이고, 그 안에서는 자주 가는 나라가 먼저다', () => {
    const result = codes(searchCountries('미'));
    expect(result[0]).toBe('US');
    // '미얀마'(시작)가 '나미비아'(포함)보다 앞이다.
    expect(result.indexOf('MM')).toBeLessThan(result.indexOf('NA'));
    expect(codes(searchCountries('korea'))).toEqual(['KR', 'KP']);
  });

  it('결과는 최대 개수까지만 돌려준다', () => {
    expect(searchCountries('아')).toHaveLength(MAX_COUNTRY_RESULTS);
    expect(searchCountries('아', 3)).toHaveLength(3);
  });

  it('맞는 나라가 없으면 빈 목록이다', () => {
    expect(searchCountries('없는나라이름')).toEqual([]);
  });
});
