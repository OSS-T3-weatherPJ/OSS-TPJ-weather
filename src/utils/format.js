/** 반올림한 숫자에 단위를 붙인다. 값이 없으면 '-' */
export function formatNumber(value, suffix = '') {
  return value == null ? '-' : `${Math.round(value)}${suffix}`;
}

/** 강수량은 소수점 1자리까지: '6.4 mm' */
export function formatPrecipitation(value) {
  return value == null ? '-' : `${value.toFixed(1)} mm`;
}
