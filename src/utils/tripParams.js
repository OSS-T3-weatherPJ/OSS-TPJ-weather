import { MAX_DAYS_AHEAD, MAX_DESTINATIONS, MAX_TRIP_DAYS } from '../constants';
import { findCountry, findCountryByName } from './countries';
import { addDays, diffDays, isISODate, todayISO } from './date';
import { isValidSplit, movesToBoundaries } from './itinerary';

// 소수점 4자리는 약 11m 간격이다. 날씨 격자(수 km)보다 충분히 촘촘하고 주소는 짧아진다.
const COORD_DIGITS = 4;

const PLACE_ERROR =
  '주소에 여행지 정보가 없거나 올바르지 않아요. 여행지를 다시 골라 주세요.';
const END_BEFORE_START_ERROR =
  '주소의 종료일이 시작일보다 앞이에요. 날짜를 다시 골라 주세요.';
const TOO_LONG_ERROR = `여행 기간은 최대 ${MAX_TRIP_DAYS}일까지 볼 수 있어요. 날짜를 다시 골라 주세요.`;
const TOO_MANY_PLACES_ERROR = `여행지는 최대 ${MAX_DESTINATIONS}곳까지 넣을 수 있어요. 여행지를 다시 골라 주세요.`;
const tooShortError = (days, places) =>
  `여행 기간(${days}일)이 여행지 수(${places}곳)보다 짧아요. 여행지마다 하루 이상 머물 수 있게 날짜를 다시 골라 주세요.`;

/**
 * 여행 정보를 결과 페이지(/weather)의 쿼리 문자열로 만든다.
 * 주소만 있으면 같은 결과를 다시 볼 수 있어서 링크로 공유할 수 있다.
 *
 * 여행지가 한 곳이면 place, 여러 곳이면 places(가는 순서대로)를 넘긴다.
 * 예: name=경주시&region=경상북도&country=대한민국&cc=KR&lat=35.8557&lon=129.2249&start=2026-12-10&end=2026-12-14
 *
 * 여러 곳이면 여행지마다 name, region, country, cc, lat, lon을 순서대로 반복한다.
 * 값이 없어도 키를 넣어서, 같은 키의 n번째 값이 모두 n번째 여행지의 값이 되게 한다.
 * moves: 직접 조정한 일정의 도착 날짜(2번째 여행지부터). 비어 있으면 넣지 않고, 결과 화면은 추천 나눔을 쓴다.
 */
export function tripToSearchParams({
  place,
  places = [place],
  startDate,
  endDate = startDate,
  moves = [],
}) {
  const params = new URLSearchParams();
  const several = places.length > 1;
  places.forEach(
    ({ name, region, country, countryCode, latitude, longitude }) => {
      params.append('name', name);
      if (several || region) params.append('region', region ?? '');
      if (several || country) params.append('country', country ?? '');
      if (several || countryCode) params.append('cc', countryCode ?? '');
      params.append('lat', latitude.toFixed(COORD_DIGITS));
      params.append('lon', longitude.toFixed(COORD_DIGITS));
    },
  );
  params.set('start', startDate);
  params.set('end', endDate);
  moves.forEach((date) => params.append('move', date));
  return params;
}

// Number('')은 0이 되므로 값이 있는지 먼저 확인한다.
function readCoordinate(raw, limit) {
  if (raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && Math.abs(value) <= limit ? value : null;
}

// 나라 코드(cc)가 없는 옛 링크(Phase 2까지)는 나라 이름으로 코드를 찾는다. 못 찾으면 ''.
function readCountryCode(cc, countryName) {
  const country = findCountry(cc) ?? findCountryByName(countryName);
  return country?.code ?? '';
}

/**
 * 주소의 여행지 목록을 읽는다. 잘못된 여행지는 null이다.
 * region, country, cc는 빠질 수 있다(한 곳이면 값이 없을 때 넣지 않고, 옛 링크에는 cc가 없다).
 * 어떤 키의 개수가 여행지 수와 다르면 몇 번째 여행지의 값인지 알 수 없으므로 빈 값으로 본다.
 */
function readPlaces(params) {
  const names = params.getAll('name');
  const column = (key) => {
    const values = params.getAll(key);
    return values.length === names.length ? values : names.map(() => '');
  };
  const [regions, countries, codes, lats, lons] = [
    'region',
    'country',
    'cc',
    'lat',
    'lon',
  ].map(column);

  return names.map((rawName, i) => {
    const name = rawName.trim();
    const latitude = readCoordinate(lats[i], 90);
    const longitude = readCoordinate(lons[i], 180);
    if (!name || latitude === null || longitude === null) return null;
    return {
      id: `url:${latitude},${longitude}`,
      name,
      region: regions[i],
      country: countries[i],
      countryCode: readCountryCode(codes[i], countries[i]),
      latitude,
      longitude,
    };
  });
}

// 직접 조정한 일정(move)은 2번째 여행지부터의 도착 날짜다.
// 개수가 맞지 않거나 여행지마다 하루 이상 머물 수 없는 날짜면 무시하고 추천 나눔을 쓴다.
function readMoves(params, startDate, endDate, placeCount) {
  const moves = params.getAll('move');
  if (moves.length !== placeCount - 1 || !moves.every(isISODate)) return [];
  const boundaries = movesToBoundaries(moves, startDate);
  const totalDays = diffDays(startDate, endDate) + 1;
  return isValidSplit(boundaries, totalDays) ? moves : [];
}

// Phase 1 주소(date=)로 공유된 링크는 하루 여행으로 읽는다.
// end가 빠져 있으면 하루 여행으로 본다.
function readDates(params) {
  if (params.has('start')) {
    const start = params.get('start');
    return { start, end: params.get('end') ?? start };
  }
  const date = params.get('date') ?? '';
  return { start: date, end: date };
}

function checkDate(date, today) {
  if (!isISODate(date)) {
    return '주소의 날짜가 올바르지 않아요. 날짜를 다시 골라 주세요.';
  }
  if (date < today) return '이미 지난 날짜예요. 새 날짜를 골라 주세요.';
  if (date > addDays(today, MAX_DAYS_AHEAD)) {
    return `오늘부터 ${MAX_DAYS_AHEAD}일 안의 날짜만 볼 수 있어요.`;
  }
  return null;
}

// 시작일이 틀리면 두 날짜를 모두 비우고, 종료일만 틀리면 시작일은 남겨서 폼에 채운다.
function checkDates(start, end, today) {
  const startError = checkDate(start, today);
  if (startError) return { startDate: '', endDate: '', error: startError };

  let endError = checkDate(end, today);
  if (!endError && end < start) endError = END_BEFORE_START_ERROR;
  if (!endError && diffDays(start, end) + 1 > MAX_TRIP_DAYS) {
    endError = TOO_LONG_ERROR;
  }
  if (endError) return { startDate: start, endDate: '', error: endError };

  return { startDate: start, endDate: end, error: null };
}

/**
 * 결과 페이지 주소의 쿼리 문자열을 읽는다.
 * 공유받은 링크의 날짜가 지났을 수도 있어서, 문제가 있으면 error에 안내 문구를 담고
 * 올바른 값(places, startDate, endDate)만 돌려줘서 폼을 미리 채울 수 있게 한다.
 *
 * @returns {{
 *   place: object | null,   첫 여행지 (places[0])
 *   places: object[],       가는 순서대로의 여행지. 하나라도 잘못됐거나 너무 많으면 []
 *   moves: string[],        직접 조정한 도착 날짜. 없거나 맞지 않으면 []이고 추천 나눔을 쓴다
 *   startDate: string,
 *   endDate: string,
 *   error: string | null,
 * }}
 */
export function parseTripParams(params, today = todayISO()) {
  const readResult = readPlaces(params);
  const placesOk =
    readResult.length > 0 &&
    readResult.length <= MAX_DESTINATIONS &&
    readResult.every(Boolean);
  const places = placesOk ? readResult : [];

  const { start, end } = readDates(params);
  const dates = checkDates(start, end, today);
  const { startDate, endDate } = dates;

  let { error } = dates;
  if (!placesOk) {
    error =
      readResult.length > MAX_DESTINATIONS
        ? TOO_MANY_PLACES_ERROR
        : PLACE_ERROR;
  } else if (!error && diffDays(startDate, endDate) + 1 < places.length) {
    error = tooShortError(diffDays(startDate, endDate) + 1, places.length);
  }

  return {
    place: places[0] ?? null,
    places,
    moves: error ? [] : readMoves(params, startDate, endDate, places.length),
    startDate,
    endDate,
    error,
  };
}
