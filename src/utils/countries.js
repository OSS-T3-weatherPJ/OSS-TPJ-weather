// 나라 목록은 앱 안에 두고, 이름은 브라우저의 Intl.DisplayNames로 만든다. API를 부르지 않는다.

/** ISO 3166-1 두 글자 코드 249개와 코소보(XK, 지명 데이터 GeoNames가 쓰는 코드) */
const COUNTRY_CODES = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ
BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM
DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS
GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN
KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ
MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM
PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV
SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
VN VU WF WS YE YT ZA ZM ZW XK
`
  .trim()
  .split(/\s+/);

/** 나라 칸이 비어 있을 때 먼저 보여주고, 검색 결과에서도 앞에 두는 나라 */
export const POPULAR_COUNTRY_CODES = [
  'KR',
  'JP',
  'VN',
  'TH',
  'TW',
  'CN',
  'PH',
  'US',
  'HK',
  'SG',
  'GU',
  'FR',
];

/** 공식 이름이 바뀌었거나 흔히 다르게 부르는 이름. 검색에만 쓴다. */
const ALIASES = {
  KR: ['한국', '남한'],
  TR: ['터키', 'turkey'],
  US: ['usa', 'america', '아메리카'],
  GB: ['uk', 'england', 'britain', '잉글랜드'],
  NL: ['holland', '홀랜드'],
  CZ: ['czech republic'],
  AE: ['uae'],
  MM: ['버마', 'burma'],
  CI: ['ivory coast'],
  SZ: ['swaziland', '스와질란드'],
  MK: ['macedonia', '마케도니아'],
  CV: ['cape verde'],
};

export const MAX_COUNTRY_RESULTS = 8;

const koreanNames = new Intl.DisplayNames(['ko'], { type: 'region' });
const englishNames = new Intl.DisplayNames(['en'], { type: 'region' });

// '홍콩(중국 특별행정구)'처럼 괄호가 붙은 이름은 괄호 앞까지만 보여준다.
const shortName = (name) => name.replace(/\s*\(.*\)\s*$/, '');

// 대소문자, 띄어쓰기, 점·하이픈·따옴표는 무시하고 비교한다. 예: '바티칸시국' = '바티칸 시국'
const normalize = (text) => text.toLowerCase().replace(/[\s.\-'’]/g, '');

/** @typedef {{ code: string, name: string, englishName: string }} Country */

/** 모든 나라를 한국어 이름 가나다순으로 */
export const COUNTRIES = COUNTRY_CODES.map((code) => ({
  code,
  name: shortName(koreanNames.of(code)),
  englishName: englishNames.of(code),
})).sort((a, b) => a.name.localeCompare(b.name, 'ko'));

const byCode = new Map(COUNTRIES.map((country) => [country.code, country]));

// 검색에 쓰는 이름들: 짧은 한국어 이름, 괄호까지 붙은 원래 이름, 영어 이름, 별칭
const searchTerms = new Map(
  COUNTRIES.map((country) => [
    country.code,
    [
      country.name,
      koreanNames.of(country.code),
      country.englishName,
      ...(ALIASES[country.code] ?? []),
    ].map(normalize),
  ]),
);

/** 'JP' → 일본. 없는 코드면 null */
export function findCountry(code) {
  return byCode.get(code?.toUpperCase()) ?? null;
}

/**
 * 나라 이름으로 나라를 찾는다. 나라 코드(cc)가 없는 옛 결과 주소에서 쓴다.
 * 예: '일본' → 일본, '홍콩(중국 특별행정구)' → 홍콩. 못 찾으면 null
 */
export function findCountryByName(name) {
  const target = normalize(name ?? '');
  if (!target) return null;
  return (
    COUNTRIES.find((country) =>
      searchTerms.get(country.code).includes(target),
    ) ?? null
  );
}

const popularOrder = (code) => {
  const index = POPULAR_COUNTRY_CODES.indexOf(code);
  return index === -1 ? POPULAR_COUNTRY_CODES.length : index;
};

/**
 * 나라 칸 자동완성. 한국어 이름, 영어 이름, 별칭, 두 글자 코드로 찾는다.
 * 정렬: 코드가 정확히 같은 나라 → 이름이 입력으로 시작하는 나라 → 이름에 입력이 들어 있는 나라.
 * 같은 순위 안에서는 자주 가는 나라가 먼저, 나머지는 가나다순이다.
 * 입력이 비어 있으면 자주 가는 나라를 보여준다.
 *
 * @returns {Country[]} 최대 limit개
 */
export function searchCountries(query, limit = MAX_COUNTRY_RESULTS) {
  const target = normalize(query ?? '');
  if (!target) {
    return POPULAR_COUNTRY_CODES.slice(0, limit).map(findCountry);
  }

  const matchRank = (country) => {
    if (country.code.toLowerCase() === target) return 0;
    const terms = searchTerms.get(country.code);
    if (terms.some((term) => term.startsWith(target))) return 1;
    if (terms.some((term) => term.includes(target))) return 2;
    return null;
  };

  return COUNTRIES.map((country, order) => ({
    country,
    order,
    rank: matchRank(country),
  }))
    .filter(({ rank }) => rank !== null)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        popularOrder(a.country.code) - popularOrder(b.country.code) ||
        a.order - b.order,
    )
    .slice(0, limit)
    .map(({ country }) => country);
}
