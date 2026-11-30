# 여행 날씨 체크

여행지와 날짜를 입력하면 **그날의 날씨를 미리 알려주는** 웹 서비스입니다.
16일 안의 날짜는 일기예보로, 그보다 먼 날짜는 과거 10년 동안의 실제 기록으로 날씨를 예상합니다.

<img src="./assets/screenshot-forecast.png" alt="경주시의 3일 뒤 예보와 시간대별 날씨" width="560"/>

## 주요 기능

- **여행지 검색:** 국내(서울, 경주, 제주시)와 해외(오사카, 다낭, 파리) 모두 한국어로 검색하고 자동완성됩니다. 키보드(↑↓, Enter, Esc)로도 고를 수 있습니다.
- **예보 (오늘부터 16일):** 날씨, 최고/최저 기온, 비 올 확률, 강수량, 최대 풍속과 3시간 간격 날씨를 보여줍니다.
- **통계 기반 예상 (그 이후):** 과거 10년 같은 날짜의 기록으로 비 올 확률과 평균 기온을 계산합니다. 화면에 `과거 10년 통계`라고 표시해 예보와 구분합니다.
- **화면 설정:** °C/°F 전환과 다크모드를 지원하고, 설정은 브라우저에 저장됩니다.

| 먼 날짜: 통계 기반 예상 | 모바일 · 다크모드 |
|---|---|
| <img src="./assets/screenshot-climate.png" alt="경주시의 60일 뒤 날씨를 과거 10년 통계로 예상한 화면" width="420"/> | <img src="./assets/screenshot-mobile-dark.png" alt="모바일 다크모드에서 본 오사카 예보" width="220"/> |

## 날씨는 이렇게 계산합니다

| 날짜 | 데이터 | 비 올 확률 |
|---|---|---|
| 오늘부터 16일 | [Open-Meteo 예보 API](https://open-meteo.com/en/docs) | 예보의 하루 최대 강수 확률 |
| 그 이후 | [Open-Meteo 과거 기록 API](https://open-meteo.com/en/docs/historical-weather-api), 과거 10년 같은 날짜 | 10년 중 비나 눈이 1mm 이상 온 해의 비율 (예: 4년 → 40%) |

- 2월 29일은 평년에는 2월 28일 기록을 씁니다.
- 과거 기록 API는 같은 IP의 동시 요청이 많으면 거절합니다. 그래서 연도별 요청을 동시에 4개까지만 보내고, 거절되면 다시 시도합니다. 먼 날짜는 조회에 2~5초쯤 걸립니다.
- 지명 검색은 [Photon](https://photon.komoot.io/)(국내 지명에 강함)과 [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api)(해외 지명에 강함)을 동시에 조회해 합칩니다. 자세한 이유는 [docs/PLAN.md](docs/PLAN.md) 2절에 있습니다.

## 시작하기

[Node.js](https://nodejs.org/) 18 이상이 필요합니다. **API 키는 필요 없습니다.**

```bash
git clone https://github.com/OSS-T3-weatherPJ/OSS-TPJ-weather.git
cd OSS-TPJ-weather
npm install
npm run dev
```

브라우저에서 http://localhost:5173/OSS-TPJ-weather/ 를 엽니다. 주소 끝의 `/OSS-TPJ-weather/`는 GitHub Pages 배포 경로에 맞춘 것입니다.

Google Analytics를 쓰려면 `.env.example`을 참고해 `.env.local`에 `VITE_GOOGLE_ANALYTICS_ID`를 넣으세요. 선택 사항입니다.

### 명령어

| 명령어 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm test` | 단위 테스트 실행 (Vitest) |
| `npm run lint` | ESLint 검사 |
| `npm run build` | `dist/`에 배포용 빌드 |
| `npm run preview` | 빌드 결과 미리 보기 |
| `npm run deploy` | 빌드 후 GitHub Pages(`gh-pages` 브랜치)에 배포 |

## 기술 스택

React 18 · Vite 5 · Tailwind CSS 3 · TanStack Query 5 · Axios · React Icons · Vitest

## 폴더 구조

```
src/
├── components/   화면 컴포넌트 (TripWeather가 메인 화면)
├── hooks/        데이터 조회(useTripWeather, usePlaceSearch)와 단위 설정(useMetrics)
├── services/     외부 API 호출: weather.js(예보·과거 기록), geocoding.js(지명 검색)
├── utils/        날짜 계산, 통계 계산, 날씨 코드 변환 등 순수 함수
└── constants.js  기준값 (통계 연도 수, 비 판정 기준 등)
docs/PLAN.md      구현 계획과 결정 사항
```

테스트는 대상 파일 옆에 `*.test.js`로 둡니다.

## 로드맵

- [x] **Phase 1:** 여행지와 날짜 하나 → 그날의 날씨
- [ ] **Phase 2:** 여행 기간 → 날짜별 날씨 목록. 비 오는 날(비 올 확률 50% 이상)이 30% 이상이면 앞뒤 2주 안에서 대체 기간을 추천

자세한 계획은 [docs/PLAN.md](docs/PLAN.md)에 있습니다.

## 기여 방법

브랜치는 `타입/설명`(예: `feat/phase2-date-range`), 커밋 메시지는 `타입: 영어 설명`(예: `feat: add search`) 형식입니다.
타입은 `feat`, `fix`, `docs`, `style`, `refactor`입니다. 자세한 규칙은 [docs/PLAN.md](docs/PLAN.md) 5절을 참고하세요.

## 출처와 라이선스

- 이 프로젝트는 [DzmitryUr/weather-app-react](https://github.com/DzmitryUr/weather-app-react)(MIT)를 바탕으로 만들었습니다. 라이선스는 [MIT](LICENSE)입니다.
- 날씨 데이터: [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- 지명 데이터: [Photon](https://photon.komoot.io/), [© OpenStreetMap 기여자](https://www.openstreetmap.org/copyright) ([ODbL](https://opendatacommons.org/licenses/odbl/)), [GeoNames](https://www.geonames.org/) (Open-Meteo Geocoding)
