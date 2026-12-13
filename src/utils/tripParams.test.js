import { describe, expect, it } from 'vitest';
import { parseTripParams, tripToSearchParams } from './tripParams';

const TODAY = '2026-12-03';
const BASE = 'name=경주시&lat=35.8557&lon=129.2249';

const gyeongju = {
  id: 'photon:R7740688',
  source: 'photon',
  name: '경주시',
  region: '경상북도',
  country: '대한민국',
  countryCode: 'KR',
  latitude: 35.8556705,
  longitude: 129.2248811,
  rank: 0,
};

const parse = (query) => parseTripParams(new URLSearchParams(query), TODAY);

describe('tripToSearchParams', () => {
  it('여행지와 기간을 쿼리 문자열로 만들고 좌표는 소수점 4자리로 줄인다', () => {
    const params = tripToSearchParams({
      place: gyeongju,
      startDate: '2026-12-06',
      endDate: '2026-12-09',
    });
    expect(Object.fromEntries(params)).toEqual({
      name: '경주시',
      region: '경상북도',
      country: '대한민국',
      cc: 'KR',
      lat: '35.8557',
      lon: '129.2249',
      start: '2026-12-06',
      end: '2026-12-09',
    });
  });

  it('지역과 나라가 없으면 넣지 않고, 종료일이 없으면 시작일과 같게 한다', () => {
    const params = tripToSearchParams({
      place: { ...gyeongju, region: '', country: '', countryCode: '' },
      startDate: '2026-12-06',
    });
    expect([...params.keys()]).toEqual(['name', 'lat', 'lon', 'start', 'end']);
    expect(params.get('end')).toBe('2026-12-06');
  });
});

describe('parseTripParams', () => {
  it('tripToSearchParams로 만든 주소를 다시 읽으면 같은 여행이 된다', () => {
    const query = tripToSearchParams({
      place: gyeongju,
      startDate: '2026-12-06',
      endDate: '2026-12-09',
    });
    const { place, startDate, endDate, error } = parse(query.toString());
    expect(error).toBeNull();
    expect([startDate, endDate]).toEqual(['2026-12-06', '2026-12-09']);
    expect(place).toMatchObject({
      name: '경주시',
      region: '경상북도',
      country: '대한민국',
      countryCode: 'KR',
      latitude: 35.8557,
      longitude: 129.2249,
    });
  });

  it('나라 코드(cc)가 없는 옛 링크는 나라 이름으로 코드를 찾고, 못 찾으면 비워 둔다', () => {
    const codeOf = (query) =>
      parse(`${BASE}&start=2026-12-06&${query}`).place.countryCode;
    expect(codeOf('country=대한민국')).toBe('KR');
    expect(codeOf('country=일본')).toBe('JP');
    expect(codeOf('cc=jp&country=대한민국')).toBe('JP');
    expect(codeOf('cc=ZZ&country=일본')).toBe('JP');
    expect(codeOf('country=없는나라')).toBe('');
    expect(codeOf('')).toBe('');
  });

  it('Phase 1 주소(date=)는 하루 여행으로 읽는다', () => {
    const result = parse(`${BASE}&date=2026-12-06`);
    expect(result.error).toBeNull();
    expect([result.startDate, result.endDate]).toEqual([
      '2026-12-06',
      '2026-12-06',
    ]);
  });

  it('end가 없으면 하루 여행으로 읽는다', () => {
    const result = parse(`${BASE}&start=2026-12-06`);
    expect(result.error).toBeNull();
    expect(result.endDate).toBe('2026-12-06');
  });

  it('이름이나 좌표가 없거나 범위를 벗어나면 여행지 오류를 낸다', () => {
    for (const query of [
      '',
      'lat=35.8&lon=129.2&start=2026-12-06',
      'name=경주시&lon=129.2&start=2026-12-06',
      'name=경주시&lat=&lon=129.2&start=2026-12-06',
      'name=경주시&lat=91&lon=129.2&start=2026-12-06',
      'name=경주시&lat=35.8&lon=abc&start=2026-12-06',
    ]) {
      const result = parse(query);
      expect(result.place, query).toBeNull();
      expect(result.error, query).toMatch(/여행지/);
    }
  });

  it('여행지가 틀려도 올바른 기간은 돌려줘서 폼을 미리 채운다', () => {
    const result = parse('start=2026-12-06&end=2026-12-08');
    expect([result.startDate, result.endDate]).toEqual([
      '2026-12-06',
      '2026-12-08',
    ]);
  });

  it('시작일이 없거나, 없는 날짜거나, 지났거나, 너무 멀면 두 날짜를 비우고 여행지는 남긴다', () => {
    const cases = {
      '': /올바르지/,
      '&start=2026-02-30&end=2026-12-08': /올바르지/,
      '&start=2026-12-02&end=2026-12-08': /지난/,
      '&start=2027-12-04': /365일/,
    };
    for (const [suffix, message] of Object.entries(cases)) {
      const result = parse(BASE + suffix);
      expect(result.place?.name, suffix).toBe('경주시');
      expect([result.startDate, result.endDate], suffix).toEqual(['', '']);
      expect(result.error, suffix).toMatch(message);
    }
  });

  it('종료일만 틀리면 시작일은 남긴다', () => {
    const cases = {
      '&start=2026-12-06&end=2026-12-32': /올바르지/,
      '&start=2026-12-06&end=2026-12-05': /시작일보다 앞/,
      '&start=2026-12-06&end=2027-01-05': /최대 30일/,
      '&start=2027-11-30&end=2027-12-04': /365일/,
    };
    for (const [suffix, message] of Object.entries(cases)) {
      const result = parse(BASE + suffix);
      expect(result.startDate, suffix).not.toBe('');
      expect(result.endDate, suffix).toBe('');
      expect(result.error, suffix).toMatch(message);
    }
  });

  it('오늘부터 365일 뒤까지, 최대 30일 기간은 볼 수 있다', () => {
    expect(parse(`${BASE}&start=2026-12-03&end=2026-12-03`).error).toBeNull();
    expect(parse(`${BASE}&start=2027-12-03&end=2027-12-03`).error).toBeNull();
    expect(parse(`${BASE}&start=2026-12-06&end=2027-01-04`).error).toBeNull();
  });
});
