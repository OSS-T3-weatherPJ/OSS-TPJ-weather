# 여행 날씨 체크

여행지와 여행 기간을 입력하면 **날짜별 날씨**를 보여주는 웹 서비스입니다.
강우확률이 높은 날이 많으면 입력한 기간과 가까운 대체 기간도 추천합니다.

<img src="./assets/screenshot-forecast.png" alt="여행 날짜의 날씨 예보와 시간대별 날씨" width="560"/>

## 주요 기능

- **여행지 검색:** 국내와 해외 여행지를 검색하고 자동완성 결과에서 선택합니다. 키보드(↑↓, Enter, Esc)로도 고를 수 있습니다.
- **여행 기간 선택:** 시작일과 종료일을 입력합니다. 하루 여행은 시작일과 종료일을 같은 날로 선택하면 됩니다. 기간은 최대 30일입니다.
- **날짜별 날씨:** 여행 기간에 해당하는 날씨를 날짜별 카드로 보여줍니다.
- **대체 기간 추천:** 여행 기간 중 강우확률이 50% 이상인 날이 30% 이상이면, 앞뒤 14일 안에서 비 오는 날 비율이 더 낮은 가장 가까운 같은 길이의 기간을 추천합니다.
- **예보와 통계 구분:** 오늘부터 16일 이내의 날짜는 예보를 사용합니다. 예보가 없는 날짜는 과거 10년의 같은 날짜 기록을 바탕으로 계산한 통계 기반 예상치로 표시합니다.
- **공유할 수 있는 결과 주소:** 여행지와 시작일·종료일이 주소에 포함되어 새로고침하거나 링크를 공유해도 같은 여행 기간을 확인할 수 있습니다.
- **화면 설정:** °C/°F 전환과 다크모드를 지원하고, 설정은 브라우저에 저장됩니다.

| 먼 날짜: 통계 기반 예상 | 모바일 · 다크모드 |
|---|---|
| <img src="./assets/screenshot-climate.png" alt="과거 기록을 사용한 날씨 통계 기반 예상" width="420"/> | <img src="./assets/screenshot-mobile-dark.png" alt="모바일 다크모드 화면" width="220"/> |

### 화면 구성

| 주소 | 화면 |
|---|---|
| `/` | 여행지와 여행 기간 입력 |
| `/weather?name=경주시&lat=35.8557&lon=129.2249&date=2026-12-10&endDate=2026-12-12` | 날짜별 날씨 결과 |
| `/about` | 서비스 소개, 날씨 계산 방식, 데이터 출처 |
| 그 밖의 주소 | 404 안내 |

## 날씨와 추천은 이렇게 계산합니다

| 날짜 | 데이터 | 비 올 확률 |
|---|---|---|
| 오늘부터 16일 | [Open-Meteo 예보 API](https://open-meteo.com/en/docs) | 예보의 하루 최대 강수 확률 |
| 예보 이후 날짜 | [Open-Meteo 과거 기록 API](https://open-meteo.com/en/docs/historical-weather-api), 과거 10년 같은 날짜 | 10년 중 비나 눈이 1mm 이상 온 해의 비율 (예: 4년 → 40%) |

- 강우확률이 50% 이상인 날을 비 오는 날로 계산합니다.
- 여행 기간 중 비 오는 날의 비율이 30% 이상이면 대체 기간을 찾습니다.
- 대체 기간은 여행과 같은 길이이며, 입력 기간의 시작일 기준 앞뒤 14일 안에서 찾습니다.
- 오늘 이전이거나 허용된 날짜 범위를 벗어난 기간은 추천하지 않습니다.
- 조건에 맞는 기간이 없으면 대체 기간이 없다는 안내를 표시합니다.
- 2월 29일은 평년에는 2월 28일의 과거 기록을 사용합니다.
- 과거 기록 API는 같은 IP의 동시 요청이 많으면 거절할 수 있습니다. 그래서 연도별 요청을 동시에 4개까지만 보내고, 거절되면 다시 시도합니다. 먼 날짜는 조회에 몇 초 걸릴 수 있습니다.
- 지명 검색은 [Photon](https://photon.komoot.io/)과 [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api)을 함께 사용합니다. 자세한 내용은 [docs/PLAN.md](docs/PLAN.md)를 참고하세요.

## 다른 기간은 이렇게 고릅니다

1. 여행 기간의 날씨를 먼저 받아 보여주고, 비 오는 날이 30% 이상일 때만 `시작일 - 14일` ~ `종료일 + 14일`의 날씨를 한 번 더 받습니다. 오늘 이전과 오늘부터 365일 뒤 이후는 뺍니다. 비 걱정이 적은 여행은 추가 요청이 없어서, 예보 범위 안의 여행은 바로 결과가 나옵니다.
2. 여행 길이만큼의 창을 하루씩 밀면서, 누적합으로 창마다 비 오는 날 수와 평균 비 올 확률을 구합니다(O(n)).
3. 비 오는 날이 30% 미만인 기간을 **옮긴 일수 → 비 오는 날 수 → 평균 비 올 확률 → 날짜** 순으로 정렬해 3개를 고릅니다.
4. 그런 기간이 없으면 원래보다 비 오는 날이 적은 기간 중 가장 적은 기간 하나를 참고로 보여주고, 그것도 없으면 "앞뒤 2주 안에는 더 나은 기간이 없어요"라고 안내합니다.

통계 날짜가 들어간 기간에는 `통계 포함` 표시를 붙입니다. 코드는 [src/utils/recommend.js](src/utils/recommend.js)에 있습니다.

## 시작하기

[Node.js](https://nodejs.org/) 18 이상이 필요합니다. **API 키는 필요 없습니다.**

```bash
git clone https://github.com/OSS-T3-weatherPJ/OSS-TPJ-weather.git
cd OSS-TPJ-weather
npm install
npm run dev
```

브라우저에서 http://localhost:5173/ 을 엽니다.

Google Analytics를 쓰려면 `.env.example`을 참고해 `.env.local`에 `VITE_GOOGLE_ANALYTICS_ID`를 넣으세요. 선택 사항입니다.

### 명령어

| 명령어 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm test` | 단위 테스트 실행 (Vitest) |
| `npm run test:api` | 외부 API 응답 검사 (Postman CLI 필요) |
| `npm run lint` | ESLint 검사 |
| `npm run build` | `dist/`에 배포용 빌드 |
| `npm run preview` | 빌드 결과 미리 보기 |

## 배포 (Vercel)

[Vercel](https://vercel.com/)에서 이 GitHub 저장소를 Import하면 Vite 프로젝트로 인식해서 따로 설정하지 않아도 배포됩니다(빌드 `npm run build`, 결과 폴더 `dist`).

- 저장소와 연결해 두면 `main`에 push할 때마다 다시 배포되고, 다른 브랜치와 PR에는 미리보기 주소가 생깁니다.
- [vercel.json](vercel.json)이 모든 주소를 `index.html`로 보냅니다. 그래서 `/weather`나 `/about`에서 새로고침해도 404가 나지 않습니다.
- Google Analytics를 쓰려면 Vercel 프로젝트 설정의 Environment Variables에 `VITE_GOOGLE_ANALYTICS_ID`를 넣습니다.

## 외부 API 테스트 (Postman)

[postman/travel-weather.postman_collection.json](postman/travel-weather.postman_collection.json)은 앱이 쓰는 외부 API 4개(Open-Meteo 예보·과거 기록, Photon, Open-Meteo Geocoding)를 앱과 같은 파라미터로 호출합니다.

[Postman CLI](https://learning.postman.com/docs/postman-cli/postman-cli-installation/)를 설치한 뒤 `npm run test:api`로 실행합니다. 로그인은 필요 없습니다. Postman 앱에서는 Import로 이 파일을 열어 요청을 하나씩 보내 볼 수 있습니다.

## 기술 스택

React 18 · React Router 6 · Vite 5 · Bootstrap 5 · Axios · React Icons · Vitest · Postman CLI · Vercel

## 폴더 구조

```
src/
├── pages/        페이지: HomePage(/), WeatherPage(/weather), AboutPage(/about), NotFoundPage
├── components/   화면 조각: Layout, TripSearch·TripForm, DayWeatherCard, TripRecommendations 등
├── hooks/        데이터 조회(useTripWeather, usePlaceSearch)와 단위 설정(useMetrics)
├── services/     외부 API 호출: weather.js(예보·과거 기록), geocoding.js(지명 검색)
├── utils/        날짜·통계·추천 계산, 주소 파라미터, 날씨 코드 변환 등
└── constants.js  기준값 (통계 연도 수, 비 판정 기준 등)
postman/          외부 API 테스트 컬렉션
docs/PLAN.md      구현 계획과 결정 사항
vercel.json       Vercel 설정
```

테스트는 대상 파일 옆에 `*.test.js`로 둡니다.

## 로드맵

- [x] **Phase 1:** 여행지와 날짜 하나 → 그날의 날씨
- [x] **Phase 2:** 여행 기간 → 날짜별 날씨 목록. 비 오는 날(비 올 확률 50% 이상)이 30% 이상이면 앞뒤 2주 안에서 대체 기간을 추천

자세한 계획은 [docs/PLAN.md](docs/PLAN.md)에 있습니다.

## 기여 방법

브랜치는 `타입/설명`(예: `feat/phase2-date-range`), 커밋 메시지는 `타입: 영어 설명`(예: `feat: add search`) 형식입니다.
타입은 `feat`, `fix`, `docs`, `style`, `refactor`입니다. 자세한 규칙은 [docs/PLAN.md](docs/PLAN.md) 5절을 참고하세요.

## 출처와 라이선스

- 이 프로젝트는 [DzmitryUr/weather-app-react](https://github.com/DzmitryUr/weather-app-react)(MIT)를 바탕으로 만들었습니다. 라이선스는 [MIT](LICENSE)입니다.
- 날씨 데이터: [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- 지명 데이터: [Photon](https://photon.komoot.io/), [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) ([ODbL](https://opendatacommons.org/licenses/odbl/)), [GeoNames](https://www.geonames.org/) (Open-Meteo Geocoding)