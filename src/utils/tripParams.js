import { MAX_DAYS_AHEAD, MAX_TRIP_DAYS } from '../constants';
import { findCountry, findCountryByName } from './countries';
import { addDays, diffDays, isISODate, todayISO } from './date';

// 소수점 4자리는 약 11m 간격이다. 날씨 격자(수 km)보다 충분히 촘촘하고 주소는 짧아진다.
const COORD_DIGITS = 4;

const PLACE_ERROR =
  '주소에 여행지 정보가 없거나 올바르지 않아요. 여행지를 다시 골라 주세요.';
const END_BEFORE_START_ERROR =
  '주소의 종료일이 시작일보다 앞이에요. 날짜를 다시 골라 주세요.';
const TOO_LONG_ERROR = `여행 기간은 최대 ${MAX_TRIP_DAYS}일까지 볼 수 있어요. 날짜를 다시 골라 주세요.`;

/**
 * 여행 정보를 결과 페이지(/weather)의 쿼리 문자열로 만든다.
 * 주소만 있으면 같은 결과를 다시 볼 수 있어서 링크로 공유할 수 있다.
 * 예: name=경주시&region=경상북도&country=대한민국&cc=KR&lat=35.8557&lon=129.2249&start=2026-12-10&end=2026-12-14
 */
export function tripToSearchParams({ place, startDate, endDate = startDate }) {
  const params = new URLSearchParams();
  params.set('name', place.name);
  if (place.region) params.set('region', place.region);
  if (place.country) params.set('country', place.country);
  if (place.countryCode) params.set('cc', place.countryCode);
  params.set('lat', place.latitude.toFixed(COORD_DIGITS));
  params.set('lon', place.longitude.toFixed(COORD_DIGITS));
  params.set('start', startDate);
  params.set('end', endDate);
  return params;
}

// Number(null)과 Number('')은 0이 되므로 값이 있는지 먼저 확인한다.
function readCoordinate(params, key, limit) {
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && Math.abs(value) <= limit ? value : null;
}

// 나라 코드(cc)가 없는 옛 링크(Phase 2까지)는 나라 이름으로 코드를 찾는다. 못 찾으면 ''.
function readCountryCode(params) {
  const country =
    findCountry(params.get('cc')) ??
    findCountryByName(params.get('country') ?? '');
  return country?.code ?? '';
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
 * 올바른 값(place, startDate, endDate)만 돌려줘서 폼을 미리 채울 수 있게 한다.
 *
 * @returns {{ place: object | null, startDate: string, endDate: string, error: string | null }}
 */
export function parseTripParams(params, today = todayISO()) {
  const name = params.get('name')?.trim() ?? '';
  const latitude = readCoordinate(params, 'lat', 90);
  const longitude = readCoordinate(params, 'lon', 180);
  const place =
    name && latitude !== null && longitude !== null
      ? {
          id: `url:${latitude},${longitude}`,
          name,
          region: params.get('region') ?? '',
          country: params.get('country') ?? '',
          countryCode: readCountryCode(params),
          latitude,
          longitude,
        }
      : null;

  const { start, end } = readDates(params);
  const { startDate, endDate, error } = checkDates(start, end, today);

  return {
    place,
    startDate,
    endDate,
    error: place ? error : PLACE_ERROR,
  };
}
