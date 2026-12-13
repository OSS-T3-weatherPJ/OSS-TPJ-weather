import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  describePlace,
  normalizeOpenMeteoResult,
  normalizePhotonFeature,
  regionOf,
  searchPlaces,
} from './geocoding';

const photonFeature = (properties, [longitude, latitude]) => ({
  properties: { osm_key: 'place', osm_type: 'R', osm_id: 1, ...properties },
  geometry: { coordinates: [longitude, latitude] },
});

const place = (overrides) => ({
  id: overrides.name,
  source: 'photon',
  region: '',
  country: '대한민국',
  countryCode: 'KR',
  rank: 0,
  ...overrides,
});

describe('normalizePhotonFeature', () => {
  it('장소를 공통 형태로 바꾼다', () => {
    const result = normalizePhotonFeature(
      photonFeature(
        {
          name: '경주시',
          osm_value: 'city',
          state: '경상북도',
          country: '대한민국',
          countrycode: 'kr',
        },
        [129.22, 35.85],
      ),
    );

    expect(result).toMatchObject({
      source: 'photon',
      name: '경주시',
      region: '경상북도',
      countryCode: 'KR',
      latitude: 35.85,
      longitude: 129.22,
      rank: 0,
    });
  });

  it('장소가 아닌 결과는 뺀다', () => {
    const notPlace = photonFeature(
      { name: '경주세무서', osm_key: 'amenity', osm_value: 'public' },
      [129, 35],
    );
    const dwelling = photonFeature(
      { name: '서울대벤처타운역신림스퀘어', osm_value: 'isolated_dwelling' },
      [126, 37],
    );

    expect(normalizePhotonFeature(notPlace)).toBeNull();
    expect(normalizePhotonFeature(dwelling)).toBeNull();
  });
});

describe('normalizeOpenMeteoResult', () => {
  const result = (overrides) => ({
    id: 1,
    name: '오사카 시',
    latitude: 34.69,
    longitude: 135.5,
    country: '일본',
    country_code: 'JP',
    admin1: '오사카 부',
    ...overrides,
  });

  it('도시는 남기고 인구로 순위를 정한다', () => {
    expect(normalizeOpenMeteoResult(result({ feature_code: 'PPLA' })).rank).toBe(0);
    expect(
      normalizeOpenMeteoResult(result({ feature_code: 'PPLA3', population: 208161 })).rank,
    ).toBe(0);
    expect(
      normalizeOpenMeteoResult(result({ feature_code: 'PPLA3', population: 1467 })).rank,
    ).toBe(2);
    expect(normalizeOpenMeteoResult(result({ feature_code: 'PPL' })).rank).toBe(3);
  });

  it('공항, 산, 옛 지명은 뺀다', () => {
    expect(normalizeOpenMeteoResult(result({ feature_code: 'AIRP' }))).toBeNull();
    expect(normalizeOpenMeteoResult(result({ feature_code: 'MT' }))).toBeNull();
    expect(normalizeOpenMeteoResult(result({ feature_code: 'PPLH' }))).toBeNull();
  });
});

describe('searchPlaces', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('대한민국은 Photon 한 곳에만 나라를 정해서 묻는다', async () => {
    const get = vi.spyOn(axios, 'get').mockResolvedValue({
      data: {
        features: [
          photonFeature(
            { name: '경주시', osm_value: 'city', countrycode: 'kr' },
            [129.22, 35.85],
          ),
        ],
      },
    });

    const places = await searchPlaces('경주', 'KR');

    expect(get).toHaveBeenCalledTimes(1);
    expect(get.mock.calls[0][0]).toContain('photon');
    expect(get.mock.calls[0][1].params).toMatchObject({
      q: '경주',
      countrycode: 'KR',
    });
    expect(places.map((p) => p.name)).toEqual(['경주시']);
  });

  it('다른 나라는 Open-Meteo 한 곳에만 나라를 정해서 묻는다', async () => {
    const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: {} });

    expect(await searchPlaces('하코네', 'JP')).toEqual([]);
    expect(get).toHaveBeenCalledTimes(1);
    expect(get.mock.calls[0][0]).toContain('open-meteo');
    expect(get.mock.calls[0][1].params).toMatchObject({
      name: '하코네',
      countryCode: 'JP',
    });
  });

  it('순위가 높은 장소부터, 같은 순위는 받은 순서대로 최대 6개를 보여준다', async () => {
    const village = (i) => ({
      id: i,
      name: `마을${i}`,
      feature_code: 'PPL',
      country_code: 'JP',
    });
    vi.spyOn(axios, 'get').mockResolvedValue({
      data: {
        results: [
          ...Array.from({ length: 6 }, (_, i) => village(i)),
          {
            id: 9,
            name: '오사카 시',
            feature_code: 'PPLA',
            country_code: 'JP',
          },
        ],
      },
    });

    const places = await searchPlaces('오사카', 'JP');

    expect(places.map((p) => p.name)).toEqual([
      '오사카 시',
      '마을0',
      '마을1',
      '마을2',
      '마을3',
      '마을4',
    ]);
  });
});

describe('regionOf, describePlace', () => {
  it('이름과 같은 지역은 빼고 지역만 보여준다', () => {
    expect(regionOf(place({ name: '경주시', region: '경상북도' }))).toBe(
      '경상북도',
    );
    expect(regionOf(place({ name: '부산광역시', region: '부산광역시' }))).toBe(
      '',
    );
  });

  it('지역과 나라를 이어 쓰고, 이름과 같은 지역은 뺀다', () => {
    expect(describePlace(place({ name: '경주시', region: '경상북도' }))).toBe(
      '경상북도, 대한민국',
    );
    expect(describePlace(place({ name: '부산광역시', region: '부산광역시' }))).toBe(
      '대한민국',
    );
  });
});
