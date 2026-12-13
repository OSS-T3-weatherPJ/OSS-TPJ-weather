import { describe, expect, it } from 'vitest';
import { parseTripParams, tripToSearchParams } from './tripParams';

const TODAY = '2026-12-03';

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
      endDate: '2026-12-08',
    });

    expect(Object.fromEntries(params)).toEqual({
      name: '경주시',
      region: '경상북도',
      country: '대한민국',
      lat: '35.8557',
      lon: '129.2249',
      date: '2026-12-06',
      endDate: '2026-12-08',
    });
  });

  it('종료일이 없으면 시작일과 같은 날짜를 사용한다', () => {
    const params = tripToSearchParams({
      place: gyeongju,
      startDate: '2026-12-06',
    });

    expect(params.get('date')).toBe('2026-12-06');
    expect(params.get('endDate')).toBe('2026-12-06');
  });

  it('지역과 나라가 없으면 넣지 않는다', () => {
    const params = tripToSearchParams({
      place: { ...gyeongju, region: '', country: '' },
      startDate: '2026-12-06',
    });

    expect([...params.keys()]).toEqual([
      'name',
      'lat',
      'lon',
      'date',
      'endDate',
    ]);
  });
});

describe('parseTripParams', () => {
  it('여행 기간 주소를 읽는다', () => {
    const query = tripToSearchParams({
      place: gyeongju,
      startDate: '2026-12-06',
      endDate: '2026-12-08',
    });

    const result = parse(query.toString());

    expect(result.error).toBeNull();
    expect(result.startDate).toBe('2026-12-06');
    expect(result.endDate).toBe('2026-12-08');
    expect(result.place).toMatchObject({
      name: '경주시',
      region: '경상북도',
      country: '대한민국',
      latitude: 35.8557,
      longitude: 129.2249,
    });
  });

  it('종료일이 없는 기존 하루짜리 주소도 읽는다', () => {
    const result = parse(
      'name=경주시&lat=35.8557&lon=129.2249&date=2026-12-06',
    );

    expect(result.error).toBeNull();
    expect(result.startDate).toBe('2026-12-06');
    expect(result.endDate).toBe('2026-12-06');
  });

  it('이름이나 좌표가 없거나 범위를 벗어나면 여행지 오류를 낸다', () => {
    for (const query of [
      '',
      'lat=35.8&lon=129.2&date=2026-12-06',
      'name=경주시&lon=129.2&date=2026-12-06',
      'name=경주시&lat=&lon=129.2&date=2026-12-06',
      'name=경주시&lat=91&lon=129.2&date=2026-12-06',
      'name=경주시&lat=35.8&lon=abc&date=2026-12-06',
    ]) {
      const result = parse(query);
      expect(result.place, query).toBeNull();
      expect(result.error, query).toMatch(/여행지/);
    }
  });

  it('여행지가 틀려도 올바른 날짜는 돌려줘서 폼을 미리 채운다', () => {
    const result = parse('date=2026-12-06&endDate=2026-12-08');

    expect(result.date).toBe('2026-12-06');
    expect(result.startDate).toBe('2026-12-06');
    expect(result.endDate).toBe('2026-12-08');
  });

  it('시작일이 없거나, 없는 날짜거나, 지났거나, 너무 멀면 오류를 낸다', () => {
    const base = 'name=경주시&lat=35.8557&lon=129.2249';
    const cases = {
      '': /올바르지/,
      '&date=2026-02-30': /올바르지/,
      '&date=2026-12-02': /지난/,
      '&date=2027-12-04': /365일/,
    };

    for (const [suffix, message] of Object.entries(cases)) {
      const result = parse(base + suffix);
      expect(result.place?.name, suffix).toBe('경주시');
      expect(result.startDate, suffix).toBe('');
      expect(result.error, suffix).toMatch(message);
    }
  });

  it('종료일이 시작일보다 빠르면 기간 오류를 낸다', () => {
    const result = parse(
      'name=경주시&lat=35.8557&lon=129.2249&date=2026-12-08&endDate=2026-12-06',
    );

    expect(result.error).toMatch(/종료일은 시작일보다/);
    expect(result.startDate).toBe('2026-12-08');
    expect(result.endDate).toBe('');
  });

  it('여행 기간이 30일을 넘으면 기간 오류를 낸다', () => {
    const result = parse(
      'name=경주시&lat=35.8557&lon=129.2249&date=2026-12-03&endDate=2027-01-02',
    );

    expect(result.error).toMatch(/최대 30일/);
    expect(result.startDate).toBe('2026-12-03');
    expect(result.endDate).toBe('');
  });

  it('오늘과 365일 뒤는 볼 수 있다', () => {
    const base = 'name=경주시&lat=35.8557&lon=129.2249';

    expect(parse(`${base}&date=2026-12-03`).error).toBeNull();
    expect(parse(`${base}&date=2027-12-03`).error).toBeNull();
  });
});