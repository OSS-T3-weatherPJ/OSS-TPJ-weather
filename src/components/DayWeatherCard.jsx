import { RAIN_MM_THRESHOLD } from '../constants';
import { useMetrics } from '../hooks/useMetrics';
import { describePlace } from '../services/geocoding';
import { FORECAST_DAYS } from '../services/weather';
import { formatKoreanDate } from '../utils/date';
import { formatNumber, formatPrecipitation } from '../utils/format';
import { describeWeather } from '../utils/weatherCode';

// *-subtle / *-emphasis 색은 Bootstrap 5.3이 다크모드에서 알아서 바꿔 준다.
function SourceBadge({ day }) {
  if (day.source === 'forecast') {
    return (
      <span className='badge rounded-pill bg-primary-subtle text-primary-emphasis'>
        예보
      </span>
    );
  }
  return (
    <span className='badge rounded-pill bg-warning-subtle text-warning-emphasis'>
      과거 {day.sampleYears}년 통계
    </span>
  );
}

/** 이름표와 값이 있는 작은 상자. 날짜별 목록의 상세에서도 쓴다. */
export function Stat({ label, value }) {
  return (
    <div className='col'>
      <div className='h-100 rounded-3 bg-body-tertiary p-2'>
        <dt className='small fw-normal text-body-secondary'>{label}</dt>
        <dd className='fs-5 fw-bold mb-0'>{value}</dd>
      </div>
    </div>
  );
}

export function DayWeatherCard({ place, day }) {
  const { metrics } = useMetrics();
  const { label, Icon } = describeWeather(day.weatherCode);
  const isForecast = day.source === 'forecast';

  return (
    <article className='d-flex flex-column align-items-center gap-3 text-center'>
      <header>
        <h2 className='fs-3 fw-bold mb-0'>{place.name}</h2>
        <p className='small text-body-secondary mb-2'>
          {describePlace(place)}
        </p>
        <p className='fw-semibold d-flex align-items-center justify-content-center gap-2 mb-0'>
          {formatKoreanDate(day.date)}
          <SourceBadge day={day} />
        </p>
      </header>

      <div className='d-flex align-items-center justify-content-center gap-2'>
        <Icon size='6rem' aria-hidden='true' />
        <div className='text-start'>
          <p className='fs-5 fw-semibold mb-0'>
            {isForecast || day.weatherCode == null ? label : `주로 ${label}`}
          </p>
          <p className='fs-2 fw-bold mb-0'>
            {formatNumber(day.tempMax, '°')}
            <span className='mx-1 text-body-tertiary'>/</span>
            <span className='text-body-secondary'>
              {formatNumber(day.tempMin, '°')}
            </span>
            <span className='ms-1 fs-5'>{metrics.temperature}</span>
          </p>
          <p className='small text-body-secondary mb-0'>최고 / 최저 기온</p>
        </div>
      </div>

      <dl className='row row-cols-3 g-2 w-100 narrow mb-0'>
        <Stat
          label='비 올 확률'
          value={formatNumber(day.precipitationProbability, '%')}
        />
        <Stat
          label={isForecast ? '강수량' : '평균 강수량'}
          value={formatPrecipitation(day.precipitationSum)}
        />
        <Stat
          label='최대 풍속'
          value={`${formatNumber(day.windSpeedMax)} ${metrics.wind}`}
        />
      </dl>

      {!isForecast && (
        <p className='small text-body-secondary narrow mb-0'>
          아직 예보가 나오지 않은 날짜예요. 과거 {day.sampleYears}년 동안 같은
          날짜의 기록으로 계산한 예상치이며, 비 올 확률은 그중{' '}
          {RAIN_MM_THRESHOLD}mm 이상 비나 눈이 온 해의 비율이에요. 실제 예보는
          여행 {FORECAST_DAYS}일 전부터 확인할 수 있어요.
        </p>
      )}
    </article>
  );
}
