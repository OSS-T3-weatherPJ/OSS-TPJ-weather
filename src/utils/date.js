// 날짜는 시간대 영향을 받지 않도록 'YYYY-MM-DD' 문자열로 다루고,
// 계산이 필요할 때만 UTC 기준 Date로 바꾼다.

const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (n) => String(n).padStart(2, '0');

export function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
}

function toUTCDate(iso) {
  const { year, month, day } = parseISODate(iso);
  return new Date(Date.UTC(year, month - 1, day));
}

function fromUTCDate(date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** 'YYYY-MM-DD' 형식이면서 달력에 있는 날짜인지 (2026-02-30은 false) */
export function isISODate(value) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    fromUTCDate(toUTCDate(value)) === value
  );
}

/** 사용자 기기 시간 기준 오늘 날짜 */
export function todayISO(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(iso, days) {
  return fromUTCDate(new Date(toUTCDate(iso).getTime() + days * DAY_MS));
}

/** b - a (일) */
export function diffDays(a, b) {
  return Math.round((toUTCDate(b) - toUTCDate(a)) / DAY_MS);
}

/** start부터 end까지(양 끝 포함) 날짜 목록 */
export function eachDay(start, end) {
  const days = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  return days;
}

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** years년 전의 같은 날짜. 2월 29일은 평년이면 2월 28일로 바꾼다. */
export function shiftYears(iso, years) {
  const { year, month, day } = parseISODate(iso);
  const targetYear = year - years;
  const targetDay =
    month === 2 && day === 29 && !isLeapYear(targetYear) ? 28 : day;
  return `${targetYear}-${pad(month)}-${pad(targetDay)}`;
}

// Intl의 ko-KR 요일 표기('토' / '(토)')는 실행 환경마다 달라서 직접 조합한다.
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function weekdayOf(iso) {
  return WEEKDAYS[toUTCDate(iso).getUTCDay()];
}

/** '2026년 12월 5일 (토)' */
export function formatKoreanDate(iso) {
  const { year, month, day } = parseISODate(iso);
  return `${year}년 ${month}월 ${day}일 (${weekdayOf(iso)})`;
}

/** 목록 한 줄에 쓰는 짧은 날짜: '12/5(토)' */
export function formatMonthDay(iso) {
  const { month, day } = parseISODate(iso);
  return `${month}/${day}(${weekdayOf(iso)})`;
}

/**
 * 여행 기간: '2026년 12월 5일 (토) ~ 12월 9일 (수)'.
 * 해가 바뀌면 끝 날짜에도 연도를 붙인다.
 */
export function formatKoreanRange(start, end) {
  if (start === end) return formatKoreanDate(start);
  const { year, month, day } = parseISODate(end);
  const endText =
    year === parseISODate(start).year
      ? `${month}월 ${day}일 (${weekdayOf(end)})`
      : formatKoreanDate(end);
  return `${formatKoreanDate(start)} ~ ${endText}`;
}
