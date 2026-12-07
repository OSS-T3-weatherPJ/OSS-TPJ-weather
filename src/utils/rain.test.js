import { describe, expect, it } from 'vitest';
import { isRainyDay, summarizeRain } from './rain';

const day = (precipitationProbability) => ({ precipitationProbability });

describe('isRainyDay', () => {
  it('비 올 확률 50% 이상이면 비 오는 날이다', () => {
    expect(isRainyDay(day(50))).toBe(true);
    expect(isRainyDay(day(98))).toBe(true);
    expect(isRainyDay(day(49))).toBe(false);
  });

  it('확률 값이 없으면 비 오지 않는 날로 본다', () => {
    expect(isRainyDay(day(null))).toBe(false);
    expect(isRainyDay(day(undefined))).toBe(false);
  });
});

describe('summarizeRain', () => {
  it('비 오는 날 수와 반올림한 비율을 구한다', () => {
    expect(summarizeRain([day(98), day(20), day(60)])).toEqual({
      total: 3,
      rainy: 2,
      percent: 67,
    });
  });

  it('빈 목록은 0%다', () => {
    expect(summarizeRain([])).toEqual({ total: 0, rainy: 0, percent: 0 });
  });
});
