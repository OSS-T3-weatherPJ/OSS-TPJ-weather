# 여행 날씨 체크

여행지와 기간을 입력하면 **날짜별 날씨를 미리 알려주고**, 비 오는 날이 많으면 **앞뒤 2주 안에서 비가 적은 다른 기간을 추천**하는 웹 서비스입니다.
여러 도시를 도는 여행이면 **비가 적게 오도록 여행지별 일수를 나눠** 줍니다.
16일 안의 날짜는 일기예보로, 그보다 먼 날짜는 과거 10년 동안의 실제 기록으로 날씨를 예상합니다.

<img src="./assets/screenshot-recommend.png" alt="프랑스 파리의 이틀 여행이 모두 비 오는 날이라 앞뒤의 비 없는 기간 3개를 추천한 화면" width="560"/>

## 주요 기능

- **나라 → 지역 검색:** 나라를 먼저 고르고, 그 나라 안에서 지역을 찾습니다. 나라는 한국어·영어·코드(`일본`, `japan`, `JP`)로 찾고, 칸이 비어 있으면 자주 가는 나라를 먼저 보여줍니다. 지역은 국내(서울, 경주, 제주시)와 해외(오사카, 다낭, 파리) 모두 한국어로 자동완성되고, 한글 이름이 없는 해외 지명은 영문(`Kyoto`)으로 찾을 수 있습니다. 키보드(↑↓, Enter, Esc)로도 고를 수 있습니다.
- **여행 기간 (최대 30일):** 시작일과 종료일을 고르면 "5일 중 비 오는 날 1일 (20%)"처럼 요약하고, 날짜별 날씨를 한 줄씩 보여줍니다. 비 오는 날(비 올 확률 50% 이상)은 색으로 강조하고, 줄을 누르면 강수량·풍속·3시간 간격 날씨가 펼쳐집니다. 하루 여행은 큰 카드로 보여줍니다.
- **비가 적은 다른 기간 추천:** 비 오는 날이 30% 이상이면 앞뒤 14일 안에서 길이가 같은 기간 중 비 오는 날이 30% 미만인 기간을 원래 날짜와 가까운 순서로 3개까지 추천합니다. `[이 기간으로 보기]`를 누르면 그 기간의 결과로 바로 이동하고, 뒤로 가기로 돌아올 수 있습니다.
- **여러 여행지 일정 (최대 4곳):** 결과 화면에서 `[+ 여행지 추가]`로 여행지를 더하면, 전체 기간은 그대로 두고 비 오는 날이 가장 적어지게 여행지별 일수를 나눕니다. 가는 순서는 추가한 순서 그대로이고, 여행지마다 하루 이상 머뭅니다(이동하는 날은 도착하는 여행지의 날로 셉니다). `[◀ 하루 일찍 이동]`, `[하루 늦게 이동 ▶]`으로 일수를 직접 조정하면 비 오는 날 합계가 바로 바뀌고, 추천 나눔보다 비 오는 날이 며칠 많은지 알려줍니다. 앞뒤 2주 다른 기간 추천은 여행지가 한 곳일 때만 보여줍니다.
- **예보 (오늘부터 16일):** 날씨, 최고/최저 기온, 비 올 확률, 강수량, 최대 풍속과 3시간 간격 날씨를 보여줍니다.
- **통계 기반 예상 (그 이후):** 과거 10년 같은 날짜의 기록으로 비 올 확률과 평균 기온을 계산합니다. 화면에 `통계`(하루 여행은 `과거 10년 통계`)라고 표시해 예보와 구분합니다.
- **공유할 수 있는 결과 주소:** 결과 화면 주소에 여행지와 기간이 들어 있어서, 새로고침하거나 링크를 보내도 같은 결과가 나옵니다. 여러 여행지 일정과 직접 조정한 일수도 주소에 들어갑니다. 지난 날짜이거나 망가진 링크면 안내를 띄우고 다시 고르게 합니다. 날짜 하나만 있던 예전 주소(`date=`)는 하루 여행으로 열고, 나라 코드(`cc`)가 없는 예전 주소는 나라 이름으로 나라 칸을 채웁니다.
- **화면 설정:** °C/°F 전환과 다크모드를 지원하고, 설정은 브라우저에 저장됩니다.

<img src="./assets/screenshot-search.png" alt="나라 칸에서 대한민국을 고르고 지역 칸에 제주를 입력해 제주시, 제주특별자치도, 제주도가 지역과 함께 나온 화면" width="560"/>

| 먼 날짜: 통계 기반 예상 | 모바일 · 다크모드 |
|---|---|
| <img src="./assets/screenshot-climate.png" alt="대한민국 경주시의 60일 뒤 5일 여행을 과거 10년 통계로 예상하고 첫날을 펼친 화면" width="420"/> | <img src="./assets/screenshot-mobile-dark.png" alt="모바일 다크모드에서 본 일본 도쿄 5일 여행, 비 오는 첫날의 3시간 간격 날씨를 펼친 화면" width="220"/> |

| 여러 여행지: 추천 나눔 | 직접 조정 (모바일 · 다크모드) |
|---|---|
| <img src="./assets/screenshot-itinerary.png" alt="일본 오사카 시, 교토 시, 도쿄를 도는 7일 여행을 비 오는 날이 가장 적게 3일, 3일, 1일로 나누고, 여행지 사이마다 이동하는 날을 하루씩 옮기는 버튼을 둔 화면" width="420"/> | <img src="./assets/screenshot-itinerary-adjusted.png" alt="모바일 다크모드에서 도쿄 도착을 하루 앞당겨 3일, 2일, 2일로 직접 조정하고, 추천 나눔과 비 오는 날 수가 같다고 알려주며 추천으로 되돌리기 버튼을 보여주는 화면" width="220"/> |

### 화면 구성

| 주소 | 화면 |
|---|---|
| `/` | 여행지와 기간 입력 |
| `/weather?name=경주시&lat=35.8557&lon=129.2249&start=2026-12-10&end=2026-12-14` | 날씨 결과와 추천 (실제 주소에는 `region`, `country`, `cc`(나라 코드)도 들어갑니다. 여행지가 여러 곳이면 여행지마다 이 값들을 차례로 반복하고, 직접 조정한 일수는 `move`(2번째 여행지부터 도착하는 날)로 넣습니다) |
| `/about` | 서비스 소개, 날씨 계산 방식, 데이터 출처 |
| 그 밖의 주소 | 404 안내 |

## 날씨는 이렇게 계산합니다

| 날짜 | 데이터 | 비 올 확률 |
|---|---|---|
| 오늘부터 16일 | [Open-Meteo 예보 API](https://open-meteo.com/en/docs) | 예보의 하루 최대 강수 확률 |
| 그 이후 | [Open-Meteo 과거 기록 API](https://open-meteo.com/en/docs/historical-weather-api), 과거 10년 같은 날짜 | 10년 중 비나 눈이 1mm 이상 온 해의 비율 (예: 4년 → 40%) |

- 2월 29일은 평년에는 2월 28일 기록을 씁니다.
- 과거 기록 API는 같은 IP의 동시 요청이 많으면 거절합니다. 그래서 연도별 요청을 동시에 4개까지만 보내고, 거절되면 다시 시도합니다. 먼 날짜는 조회에 2~5초쯤 걸립니다.
- 지명 검색은 고른 나라에 따라 서비스 하나만 부릅니다. 대한민국은 [Photon](https://photon.komoot.io/)(국내 지명에 강함), 다른 나라는 [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api)(해외 지명을 한국어로 찾음)으로 찾고, 두 서비스 모두 고른 나라 안의 결과만 받습니다. 자세한 이유는 [docs/PLAN.md](docs/PLAN.md) 6.1절에 있습니다.

## 다른 기간은 이렇게 고릅니다

1. 여행 기간의 날씨를 먼저 받아 보여주고, 비 오는 날이 30% 이상일 때만 `시작일 - 14일` ~ `종료일 + 14일`의 날씨를 한 번 더 받습니다. 오늘 이전과 오늘부터 365일 뒤 이후는 뺍니다. 비 걱정이 적은 여행은 추가 요청이 없어서, 예보 범위 안의 여행은 바로 결과가 나옵니다.
2. 여행 길이만큼의 창을 하루씩 밀면서, 누적합으로 창마다 비 오는 날 수와 평균 비 올 확률을 구합니다(O(n)).
3. 비 오는 날이 30% 미만인 기간을 **옮긴 일수 → 비 오는 날 수 → 평균 비 올 확률 → 날짜** 순으로 정렬해 3개를 고릅니다.
4. 그런 기간이 없으면 원래보다 비 오는 날이 적은 기간 중 가장 적은 기간 하나를 참고로 보여주고, 그것도 없으면 "앞뒤 2주 안에는 더 나은 기간이 없어요"라고 안내합니다.

통계 날짜가 들어간 기간에는 `통계 포함` 표시를 붙입니다. 코드는 [src/utils/recommend.js](src/utils/recommend.js)에 있습니다.

## 여행지별 일수는 이렇게 나눕니다

1. 여행지마다 전체 기간의 날씨를 **한 곳씩 차례로** 받습니다. 과거 기록 API의 동시 요청 제한에 걸리지 않게 하려는 것입니다. 한 번 받은 날씨는 저장해 두어서, 여행지를 더하면 새 여행지의 날씨만 받습니다.
2. 여행지 k곳이 n일을 나누는 모든 경우를 확인합니다(30일을 4곳이 나눠도 3,654가지). 여행지별 누적합으로 구간마다 비 오는 날 수와 비 올 확률 합을 바로 구합니다.
3. **비 오는 날 합계 → 평균 비 올 확률 → 일수가 고르게 나뉜 정도(가장 긴 곳과 짧은 곳의 차이) → 앞 여행지가 먼저 끝나는 나눔** 순으로 정렬해 첫 번째를 추천 나눔으로 보여줍니다.
4. 이동하는 날을 옮기면 받아 둔 날씨로 다시 나누므로 날씨를 다시 받지 않습니다. 주소의 `move`만 바꾸고 방문 기록은 쌓지 않으며, 추천 나눔과 같아지면 `move`를 지웁니다.

비 오는 날 합계를 가장 먼저 보기 때문에, 추천 나눔이 한쪽으로 쏠릴 수 있습니다(예: 7일을 1일, 1일, 5일). 이때는 직접 조정하면 추천보다 비 오는 날이 며칠 많아지는지 보고 고를 수 있습니다. 코드는 [src/utils/itinerary.js](src/utils/itinerary.js)에 있습니다.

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
| `npm run test:api` | 외부 API 응답 검사 (Postman CLI 필요, 아래 참고) |
| `npm run lint` | ESLint 검사 |
| `npm run build` | `dist/`에 배포용 빌드 |
| `npm run preview` | 빌드 결과 미리 보기 |

## 배포 (Vercel)

[Vercel](https://vercel.com/)에서 이 GitHub 저장소를 Import하면 Vite 프로젝트로 인식해서 따로 설정하지 않아도 배포됩니다(빌드 `npm run build`, 결과 폴더 `dist`).

- 저장소와 연결해 두면 `main`에 push할 때마다 다시 배포되고, 다른 브랜치와 PR에는 미리보기 주소가 생깁니다.
- [vercel.json](vercel.json)이 모든 주소를 `index.html`로 보냅니다. 그래서 `/weather`나 `/about`에서 새로고침해도 404가 나지 않습니다.
- Google Analytics를 쓰려면 Vercel 프로젝트 설정의 Environment Variables에 `VITE_GOOGLE_ANALYTICS_ID`를 넣습니다.

## 외부 API 테스트 (Postman)

[postman/travel-weather.postman_collection.json](postman/travel-weather.postman_collection.json)은 앱이 쓰는 외부 API 4개(Open-Meteo 예보·과거 기록, Photon, Open-Meteo Geocoding)를 앱과 같은 파라미터로 호출합니다. 요청마다 다음을 검사합니다.

- 상태 코드와 응답 헤더: JSON 응답인지, 브라우저에서 부를 수 있는지(CORS)
- 응답 본문: 앱이 쓰는 필드가 있는지, 값의 개수와 범위가 맞는지 (예: 예보 16일치, 첫날이 여행지 시간대의 오늘, 검색 결과가 모두 고른 나라 안)
- 오류와 빈 결과: 잘못된 좌표는 400, 검색 결과가 없으면 `results` 키가 빠짐

[Postman CLI](https://learning.postman.com/docs/postman-cli/postman-cli-installation/)를 설치한 뒤 `npm run test:api`로 실행합니다. 로그인은 필요 없습니다. Postman 앱에서는 Import로 이 파일을 열면 요청을 하나씩 보내 볼 수 있습니다.

## 기술 스택

React 18 · React Router 6 · Vite 5 · Bootstrap 5 · Axios · React Icons · Vitest · Postman CLI · Vercel

## 폴더 구조

```
src/
├── pages/        페이지: HomePage(/), WeatherPage(/weather), AboutPage(/about), NotFoundPage
├── components/   화면 조각: Layout(헤더·푸터), TripSearch·TripForm(입력), CountrySearch·LocationSearch(나라·지역 자동완성),
│                 TripResult(결과), DayWeatherCard(하루), TripDayList(날짜별 목록), AlternativePeriods(추천),
│                 ItineraryResult(여러 여행지 일정), AddDestination(여행지 추가) 등
├── hooks/        데이터 조회(useTripWeather, useItineraryWeather, usePlaceSearch)와 단위 설정(useMetrics)
├── services/     외부 API 호출: weather.js(예보·과거 기록), geocoding.js(지명 검색)
├── utils/        날짜·통계 계산, 비 판정(rain), 다른 기간 추천(recommend), 여행지별 일수 나눔(itinerary),
│                 나라 목록(countries), 주소 파라미터(tripParams) 등 순수 함수
└── constants.js  기준값 (통계 연도 수, 비 판정 기준, 추천 범위 등)
postman/          외부 API 테스트 컬렉션
docs/PLAN.md      구현 계획과 결정 사항
vercel.json       Vercel 설정
```

테스트는 대상 파일 옆에 `*.test.js`로 둡니다.

## 로드맵

- [x] **Phase 1:** 여행지와 날짜 하나 → 그날의 날씨
- [x] **Phase 2:** 여행 기간 → 날짜별 날씨 목록. 비 오는 날(비 올 확률 50% 이상)이 30% 이상이면 앞뒤 2주 안에서 대체 기간을 추천
- [x] **Phase 3:** 여행지 검색을 나라 → 지역 두 칸으로 나누고, 나라에 맞는 검색 서비스 하나만 호출
- [x] **Phase 4:** 여러 여행지 일정. 전체 기간을 여행지끼리 나눠 쓰고, 비가 적어지게 여행지별 일수를 추천. 일수는 직접 조정 가능

자세한 계획은 [docs/PLAN.md](docs/PLAN.md)에 있습니다.

## 기여 방법

브랜치는 `타입/설명`(예: `feat/phase2-date-range`), 커밋 메시지는 `타입: 영어 설명`(예: `feat: add search`) 형식입니다.
타입은 `feat`, `fix`, `docs`, `style`, `refactor`입니다. 자세한 규칙은 [docs/PLAN.md](docs/PLAN.md) 5절을 참고하세요.

## 출처와 라이선스

- 이 프로젝트는 [DzmitryUr/weather-app-react](https://github.com/DzmitryUr/weather-app-react)(MIT)를 바탕으로 만들었습니다. 라이선스는 [MIT](LICENSE)입니다.
- 날씨 데이터: [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- 지명 데이터: [Photon](https://photon.komoot.io/), [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) ([ODbL](https://opendatacommons.org/licenses/odbl/)), [GeoNames](https://www.geonames.org/) (Open-Meteo Geocoding)
