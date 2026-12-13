import axios from 'axios';

// 국내 지명은 Photon이, 해외 지명은 Open-Meteo가 잘 찾는다.
// 나라를 먼저 고르므로 나라에 맞는 서비스 하나만 부른다. 자세한 이유는 docs/PLAN.md 6.1 참고.
const PHOTON_URL = 'https://photon.komoot.io/api/';
const OPEN_METEO_GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export const MIN_QUERY_LENGTH = 2;
const MAX_RESULTS = 6;
const FETCH_LIMIT = 10;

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

/** 순위가 높은 장소부터, 같은 순위는 받은 순서대로 최대 MAX_RESULTS개를 남긴다. */
function sortPlaces(places) {
  return places
    .map((place, order) => ({ place, order }))
    .sort((a, b) => a.place.rank - b.place.rank || a.order - b.order)
    .slice(0, MAX_RESULTS)
    .map(({ place }) => place);
}

/** 이름과 다를 때만 지역(시·도)을 돌려준다. 예: 경주시 → '경상북도', 부산광역시 → '' */
export function regionOf(place) {
  return place.region !== place.name ? place.region : '';
}

/** '경상북도, 대한민국'처럼 이름 아래에 보여줄 설명 */
export function describePlace(place) {
  return [regionOf(place), place.country].filter(Boolean).join(', ');
}

async function searchPhoton(query, countryCode) {
  const { data } = await axios.get(PHOTON_URL, {
    params: {
      q: query,
      limit: FETCH_LIMIT,
      osm_tag: 'place',
      // lang=default가 없으면 브라우저 언어 설정 때문에 영어 이름이 돌아온다.
      lang: 'default',
      countrycode: countryCode,
    },
  });
  return (data.features ?? []).map(normalizePhotonFeature).filter(Boolean);
}

async function searchOpenMeteo(query, countryCode) {
  const { data } = await axios.get(OPEN_METEO_GEOCODING_URL, {
    params: {
      name: query,
      count: FETCH_LIMIT,
      language: 'ko',
      format: 'json',
      countryCode,
    },
  });
  return (data.results ?? []).map(normalizeOpenMeteoResult).filter(Boolean);
}

/** countryCode(예: 'KR', 'JP') 나라 안에서 query로 장소를 찾는다. */
export async function searchPlaces(query, countryCode) {
  const search = countryCode === 'KR' ? searchPhoton : searchOpenMeteo;
  return sortPlaces(await search(query, countryCode));
}
