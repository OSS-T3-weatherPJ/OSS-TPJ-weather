import { describe, expect, it } from 'vitest';
import {
  describePlace,
  mergePlaces,
  normalizeOpenMeteoResult,
  normalizePhotonFeature,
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

describe('mergePlaces', () => {
  it('다른 서비스가 준 같은 장소는 하나로 합치고 한글 이름을 남긴다', () => {
    const merged = mergePlaces(
      [place({ name: '大阪市', countryCode: 'JP', latitude: 34.69, longitude: 135.5 })],
      [
        place({
          name: '오사카 시',
          source: 'open-meteo',
          countryCode: 'JP',
          latitude: 34.7,
          longitude: 135.51,
        }),
      ],
    );

    expect(merged.map((p) => p.name)).toEqual(['오사카 시']);
  });

  it('같은 서비스 안에서는 이름이 다르면 가까워도 따로 남긴다', () => {
    const merged = mergePlaces([
      place({ name: '서울특별시', latitude: 37.567, longitude: 126.978 }),
      place({ name: '서울 도심', rank: 3, latitude: 37.57, longitude: 126.98 }),
    ]);

    expect(merged.map((p) => p.name)).toEqual(['서울특별시', '서울 도심']);
  });

  it('나라가 다르면 합치지 않는다', () => {
    const merged = mergePlaces(
      [place({ name: 'A', countryCode: 'KR', latitude: 37, longitude: 127 })],
      [place({ name: 'B', source: 'open-meteo', countryCode: 'KP', latitude: 37, longitude: 127 })],
    );

    expect(merged).toHaveLength(2);
  });

  it('순위가 높은 장소부터, 같은 순위는 받은 순서대로 최대 6개를 보여준다', () => {
    const villages = Array.from({ length: 6 }, (_, i) =>
      place({ name: `마을${i}`, rank: 3, latitude: 30 + i, longitude: 120 }),
    );
    const city = place({
      name: '오사카 시',
      source: 'open-meteo',
      countryCode: 'JP',
      latitude: 34.69,
      longitude: 135.5,
    });

    const merged = mergePlaces(villages, [city]);

    expect(merged.map((p) => p.name)).toEqual([
      '오사카 시',
      '마을0',
      '마을1',
      '마을2',
      '마을3',
      '마을4',
    ]);
  });
});

describe('describePlace', () => {
  it('지역과 나라를 이어 쓰고, 이름과 같은 지역은 뺀다', () => {
    expect(describePlace(place({ name: '경주시', region: '경상북도' }))).toBe(
      '경상북도, 대한민국',
    );
    expect(describePlace(place({ name: '부산광역시', region: '부산광역시' }))).toBe(
      '대한민국',
    );
  });
});
