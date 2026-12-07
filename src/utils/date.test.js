import { describe, expect, it } from 'vitest';
import {
  addDays,
  diffDays,
  eachDay,
  formatKoreanDate,
  formatKoreanRange,
  formatMonthDay,
  isISODate,
  isLeapYear,
  shiftYears,
  todayISO,
} from './date';

describe('addDays', () => {
  it('월과 연도 경계를 넘는다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
});

describe('diffDays', () => {
  it('두 날짜 사이의 일수를 부호와 함께 돌려준다', () => {
    expect(diffDays('2026-11-30', '2026-12-16')).toBe(16);
    expect(diffDays('2026-12-16', '2026-11-30')).toBe(-16);
    expect(diffDays('2026-12-05', '2026-12-05')).toBe(0);
  });
});

describe('eachDay', () => {
  it('양 끝을 포함한다', () => {
    expect(eachDay('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  it('하루짜리 범위는 그 날짜 하나다', () => {
    expect(eachDay('2026-12-05', '2026-12-05')).toEqual(['2026-12-05']);
  });
});

describe('shiftYears', () => {
  it('같은 월·일의 과거 날짜를 돌려준다', () => {
    expect(shiftYears('2026-12-05', 1)).toBe('2025-12-05');
    expect(shiftYears('2026-01-01', 10)).toBe('2016-01-01');
  });

  it('2월 29일은 평년이면 2월 28일로 바꾼다', () => {
    expect(shiftYears('2028-02-29', 1)).toBe('2027-02-28');
    expect(shiftYears('2028-02-29', 4)).toBe('2024-02-29');
  });
});

describe('isLeapYear', () => {
  it('4년, 100년, 400년 규칙을 따른다', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2100)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
  });
});

describe('isISODate', () => {
  it('YYYY-MM-DD 형식의 실제 날짜만 true다', () => {
    expect(isISODate('2026-12-05')).toBe(true);
    expect(isISODate('2028-02-29')).toBe(true);
    expect(isISODate('2026-02-29')).toBe(false);
    expect(isISODate('2026-13-01')).toBe(false);
    expect(isISODate('2026-1-5')).toBe(false);
    expect(isISODate('abc')).toBe(false);
    expect(isISODate('')).toBe(false);
    expect(isISODate(null)).toBe(false);
  });
});

describe('todayISO', () => {
  it('기기 시간 기준 날짜를 YYYY-MM-DD로 돌려준다', () => {
    expect(todayISO(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('formatKoreanDate', () => {
  it('요일을 포함한 한국어 날짜로 표시한다', () => {
    expect(formatKoreanDate('2026-12-05')).toBe('2026년 12월 5일 (토)');
  });
});

describe('formatMonthDay', () => {
  it('월/일(요일)로 짧게 표시한다', () => {
    expect(formatMonthDay('2026-12-05')).toBe('12/5(토)');
    expect(formatMonthDay('2027-01-01')).toBe('1/1(금)');
  });
});

describe('formatKoreanRange', () => {
  it('같은 해면 끝 날짜의 연도를 생략한다', () => {
    expect(formatKoreanRange('2026-12-05', '2026-12-09')).toBe(
      '2026년 12월 5일 (토) ~ 12월 9일 (수)',
    );
  });

  it('해가 바뀌면 끝 날짜에도 연도를 붙인다', () => {
    expect(formatKoreanRange('2026-12-30', '2027-01-02')).toBe(
      '2026년 12월 30일 (수) ~ 2027년 1월 2일 (토)',
    );
  });

  it('하루면 날짜 하나만 표시한다', () => {
    expect(formatKoreanRange('2026-12-05', '2026-12-05')).toBe(
      '2026년 12월 5일 (토)',
    );
  });
});
