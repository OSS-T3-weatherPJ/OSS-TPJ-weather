import { MAX_DAYS_AHEAD, MAX_TRIP_DAYS } from '../constants';
import { addDays, diffDays, isISODate, todayISO } from './date';

// 소수점 4자리는 약 11m 간격이다. 날씨 격자(수 km)보다 충분히 촘촘하고 주소는 짧아진다.
const COORD_DIGITS = 4;

const PLACE_ERROR =
  '주소에 여행지 정보가 없거나 올바르지 않아요. 여행지를 다시 골라 주세요.';

/**
 * 여행 정보를 결과 페이지(/weather)의 쿼리 문자열로 만든다.
 * 주소만 있으면 같은 결과를 다시 볼 수 있어서 링크로 공유할 수 있다.
 * 예: name=경주시&region=경상북도&country=대한민국&lat=35.8557&lon=129.2249&date=2026-12-06
 */
export function tripToSearchParams({ place, startDate, endDate = startDate }) {
  const params = new URLSearchParams();
  params.set('name', place.name);
  if (place.region) params.set('region', place.region);
  if (place.country) params.set('country', place.country);
  params.set('lat', place.latitude.toFixed(COORD_DIGITS));
  params.set('lon', place.longitude.toFixed(COORD_DIGITS));
  params.set('date', startDate);
  params.set('endDate', endDate);
  return params;
}

// Number(null)과 Number('')은 0이 되므로 값이 있는지 먼저 확인한다.
function readCoordinate(params, key, limit) {
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && Math.abs(value) <= limit ? value : null;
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

/**
 * 결과 페이지 주소의 쿼리 문자열을 읽는다.
 * 공유받은 링크의 날짜가 지났을 수도 있어서, 문제가 있으면 error에 안내 문구를 담고
 * 올바른 값(place 또는 date)만 돌려줘서 폼을 미리 채울 수 있게 한다.
 *
 * @returns {{ place: object | null, date: string, error: string | null }}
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
          latitude,
          longitude,
        }
      : null;

  const rawStartDate = params.get('date') ?? '';
  const rawEndDate = params.get('endDate') ?? rawStartDate;
  let rangeError =
    checkDate(rawStartDate, today) || checkDate(rawEndDate, today);

  if (!rangeError && rawEndDate < rawStartDate) {
    rangeError = '종료일은 시작일보다 빠를 수 없어요.';
  }
  if (
    !rangeError &&
    diffDays(rawStartDate, rawEndDate) + 1 > MAX_TRIP_DAYS
  ) {
    rangeError = `여행 기간은 최대 ${MAX_TRIP_DAYS}일까지 선택할 수 있어요.`;
  }

  const startError = checkDate(rawStartDate, today);
  const endError = checkDate(rawEndDate, today);
  const startDate = startError ? '' : rawStartDate;
  const endDate =
    endError || rangeError ? '' : rawEndDate;

  return {
    place,
    date: startDate,
    startDate,
    endDate,
    error: place ? rangeError : PLACE_ERROR,
  };
}