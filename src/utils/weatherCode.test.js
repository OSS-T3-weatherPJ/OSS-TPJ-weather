import { describe, expect, it } from 'vitest';
import { describeWeather } from './weatherCode';

describe('describeWeather', () => {
  it('WMO 코드를 한국어 설명과 아이콘으로 바꾼다', () => {
    const { label, Icon } = describeWeather(61);
    expect(label).toBe('약한 비');
    expect(typeof Icon).toBe('function');
  });

  it('모르는 코드나 값이 없으면 "정보 없음"을 돌려준다', () => {
    expect(describeWeather(42).label).toBe('정보 없음');
    expect(describeWeather(null).label).toBe('정보 없음');
  });
});
