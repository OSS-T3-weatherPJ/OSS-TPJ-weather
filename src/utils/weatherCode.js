import {
  WiCloudy,
  WiDayCloudy,
  WiDaySunny,
  WiDaySunnyOvercast,
  WiFog,
  WiHail,
  WiNa,
  WiRain,
  WiRainMix,
  WiShowers,
  WiSleet,
  WiSnow,
  WiSprinkle,
  WiThunderstorm,
} from 'react-icons/wi';

// WMO 날씨 코드 → 한국어 설명과 아이콘
// https://open-meteo.com/en/docs (WMO Weather interpretation codes)
const WEATHER_CODES = {
  0: { label: '맑음', Icon: WiDaySunny },
  1: { label: '대체로 맑음', Icon: WiDaySunnyOvercast },
  2: { label: '구름 조금', Icon: WiDayCloudy },
  3: { label: '흐림', Icon: WiCloudy },
  45: { label: '안개', Icon: WiFog },
  48: { label: '짙은 안개', Icon: WiFog },
  51: { label: '약한 이슬비', Icon: WiSprinkle },
  53: { label: '이슬비', Icon: WiSprinkle },
  55: { label: '강한 이슬비', Icon: WiSprinkle },
  56: { label: '어는 이슬비', Icon: WiSleet },
  57: { label: '강한 어는 이슬비', Icon: WiSleet },
  61: { label: '약한 비', Icon: WiRain },
  63: { label: '비', Icon: WiRain },
  65: { label: '강한 비', Icon: WiRain },
  66: { label: '어는 비', Icon: WiRainMix },
  67: { label: '강한 어는 비', Icon: WiRainMix },
  71: { label: '약한 눈', Icon: WiSnow },
  73: { label: '눈', Icon: WiSnow },
  75: { label: '많은 눈', Icon: WiSnow },
  77: { label: '싸락눈', Icon: WiSnow },
  80: { label: '약한 소나기', Icon: WiShowers },
  81: { label: '소나기', Icon: WiShowers },
  82: { label: '강한 소나기', Icon: WiShowers },
  85: { label: '약한 눈보라', Icon: WiSnow },
  86: { label: '눈보라', Icon: WiSnow },
  95: { label: '뇌우', Icon: WiThunderstorm },
  96: { label: '우박을 동반한 뇌우', Icon: WiHail },
  99: { label: '강한 우박을 동반한 뇌우', Icon: WiHail },
};

const UNKNOWN = { label: '정보 없음', Icon: WiNa };

export function describeWeather(code) {
  return WEATHER_CODES[code] ?? UNKNOWN;
}
