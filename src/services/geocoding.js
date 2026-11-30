import axios from 'axios';

// 국내 지명은 Photon이, 해외 지명은 Open-Meteo가 잘 찾기 때문에 둘을 함께 쓴다.
// 자세한 이유는 docs/PLAN.md 2절 참고.
const PHOTON_URL = 'https://photon.komoot.io/api/';
const OPEN_METEO_GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export const MIN_QUERY_LENGTH = 2;
const MAX_RESULTS = 6;
const FETCH_LIMIT = 10;
const SAME_PLACE_KM = 5;

// rank가 낮을수록 위에 보여준다. 0: 도시, 1: 광역 행정구역·섬, 2: 소도시·구, 3: 마을
const PHOTON_RANKS = {
  city: 0,
  province: 1,
  state: 1,
  region: 1,
  island: 1,
  archipelago: 1,
  town: 2,
  borough: 2,
  municipality: 2,
  county: 2,
  district: 2,
  village: 3,
  suburb: 3,
  quarter: 3,
  neighbourhood: 3,
  hamlet: 3,
};

const BIG_CITY_POPULATION = 100_000;
const EXCLUDED_PPL_CODES = new Set(['PPLH', 'PPLQ', 'PPLW', 'PPLCH']);

function openMeteoRank({ feature_code: code = '', population = 0 }) {
  if (code === 'PPLC' || code === 'PPLA') return 0;
  if (code.startsWith('PPL') && population >= BIG_CITY_POPULATION) return 0;
  if (code === 'ADM1' || code === 'ISL' || code === 'ISLS') return 1;
  if (/^PPLA\d$/.test(code)) return 2;
  if (code.startsWith('PPL')) return 3;
  return null;
}

export function normalizePhotonFeature(feature) {
  const p = feature.properties ?? {};
  const rank = PHOTON_RANKS[p.osm_value];
  if (p.osm_key !== 'place' || rank === undefined || !p.name) return null;
  const [longitude, latitude] = feature.geometry.coordinates;
  return {
    id: `photon:${p.osm_type}${p.osm_id}`,
    source: 'photon',
    name: p.name,
    region: p.state || p.county || p.city || '',
    country: p.country ?? '',
    countryCode: (p.countrycode ?? '').toUpperCase(),
    latitude,
    longitude,
    rank,
  };
}

export function normalizeOpenMeteoResult(result) {
  const rank = openMeteoRank(result);
  if (rank === null || EXCLUDED_PPL_CODES.has(result.feature_code)) return null;
  return {
    id: `open-meteo:${result.id}`,
    source: 'open-meteo',
    name: result.name,
    region: result.admin1 ?? '',
    country: result.country ?? '',
    countryCode: (result.country_code ?? '').toUpperCase(),
    latitude: result.latitude,
    longitude: result.longitude,
    rank,
  };
}

const hasHangul = (text) => /[가-힣]/.test(text);

function distanceKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// 서로 다른 서비스가 같은 곳을 다른 이름(예: 大阪市 / 오사카 시)으로 줄 수 있어서
// 서비스가 다르면 위치만으로, 같으면 이름까지 같을 때 중복으로 본다.
function isSamePlace(a, b) {
  if (a.countryCode !== b.countryCode) return false;
  if (a.source === b.source && a.name !== b.name) return false;
  return distanceKm(a, b) <= SAME_PLACE_KM;
}

function preferred(a, b) {
  if (hasHangul(a.name) !== hasHangul(b.name)) return hasHangul(a.name) ? a : b;
  return a.rank <= b.rank ? a : b;
}

/** 두 서비스의 검색 결과를 합치고 중복을 없앤 뒤 중요한 장소부터 정렬한다. */
export function mergePlaces(...placeLists) {
  const merged = [];
  for (const place of placeLists.flat()) {
    const index = merged.findIndex((other) => isSamePlace(other, place));
    if (index === -1) {
      merged.push(place);
    } else {
      const other = merged[index];
      merged[index] = {
        ...preferred(other, place),
        rank: Math.min(other.rank, place.rank),
      };
    }
  }
  return merged
    .map((place, order) => ({ place, order }))
    .sort((a, b) => a.place.rank - b.place.rank || a.order - b.order)
    .slice(0, MAX_RESULTS)
    .map(({ place }) => place);
}

/** '경상북도, 대한민국'처럼 이름 아래에 보여줄 설명 */
export function describePlace(place) {
  return [place.region !== place.name && place.region, place.country]
    .filter(Boolean)
    .join(', ');
}

async function searchPhoton(query) {
  const { data } = await axios.get(PHOTON_URL, {
    // lang=default가 없으면 브라우저 언어 설정 때문에 영어 이름이 돌아온다.
    params: { q: query, limit: FETCH_LIMIT, osm_tag: 'place', lang: 'default' },
  });
  return (data.features ?? []).map(normalizePhotonFeature).filter(Boolean);
}

async function searchOpenMeteo(query) {
  const { data } = await axios.get(OPEN_METEO_GEOCODING_URL, {
    params: { name: query, count: FETCH_LIMIT, language: 'ko', format: 'json' },
  });
  return (data.results ?? []).map(normalizeOpenMeteoResult).filter(Boolean);
}

export async function searchPlaces(query) {
  const [photon, openMeteo] = await Promise.allSettled([
    searchPhoton(query),
    searchOpenMeteo(query),
  ]);
  if (photon.status === 'rejected' && openMeteo.status === 'rejected') {
    throw photon.reason;
  }
  return mergePlaces(
    photon.status === 'fulfilled' ? photon.value : [],
    openMeteo.status === 'fulfilled' ? openMeteo.value : [],
  );
}
