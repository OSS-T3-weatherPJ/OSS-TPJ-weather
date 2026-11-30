import { useMetrics } from '../hooks/useMetrics';
import { describePlace } from '../services/geocoding';
import { formatKoreanDate } from '../utils/date';
import { describeWeather } from '../utils/weatherCode';

const formatNumber = (value, suffix = '') =>
  value == null ? '-' : `${Math.round(value)}${suffix}`;

function SourceBadge({ day }) {
  if (day.source === 'forecast') {
    return (
      <span className='rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900 dark:text-blue-100'>
        예보
      </span>
    );
  }
  return (
    <span className='rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900 dark:text-amber-100'>
      과거 {day.sampleYears}년 통계
    </span>
  );
}

function Stat({ label, value }) {
  return (
    <div className='rounded-lg bg-gray-50 p-3 dark:bg-gray-700'>
      <dt className='text-sm text-gray-600 dark:text-gray-300'>{label}</dt>
      <dd className='text-lg font-bold'>{value}</dd>
    </div>
  );
}

export function DayWeatherCard({ place, day }) {
  const { metrics } = useMetrics();
  const { label, Icon } = describeWeather(day.weatherCode);
  const isForecast = day.source === 'forecast';
  const precipitationSum =
    day.precipitationSum == null
      ? '-'
      : `${day.precipitationSum.toFixed(1)} mm`;

  return (
    <article className='flex flex-col items-center gap-4 text-center'>
      <header>
        <h2 className='text-2xl font-bold'>{place.name}</h2>
        <p className='text-sm text-gray-600 dark:text-gray-300'>
          {describePlace(place)}
        </p>
        <p className='mt-2 flex items-center justify-center gap-2 font-semibold'>
          {formatKoreanDate(day.date)}
          <SourceBadge day={day} />
        </p>
      </header>

      <div className='flex items-center justify-center gap-2'>
        <Icon className='text-8xl' aria-hidden='true' />
        <div className='text-left'>
          <p className='text-xl font-semibold'>
            {isForecast || day.weatherCode == null ? label : `주로 ${label}`}
          </p>
          <p className='text-3xl font-bold'>
            {formatNumber(day.tempMax, '°')}
            <span className='mx-1 text-gray-400'>/</span>
            <span className='text-gray-500 dark:text-gray-300'>
              {formatNumber(day.tempMin, '°')}
            </span>
            <span className='ml-1 text-lg'>{metrics.temperature}</span>
          </p>
          <p className='text-xs text-gray-500 dark:text-gray-400'>
            최고 / 최저 기온
          </p>
        </div>
      </div>

      <dl className='grid w-full max-w-md grid-cols-3 gap-2'>
        <Stat
          label='비 올 확률'
          value={formatNumber(day.precipitationProbability, '%')}
        />
        <Stat
          label={isForecast ? '강수량' : '평균 강수량'}
          value={precipitationSum}
        />
        <Stat
          label='최대 풍속'
          value={`${formatNumber(day.windSpeedMax)} ${metrics.wind}`}
        />
      </dl>

      {!isForecast && (
        <p className='max-w-md text-sm text-gray-600 dark:text-gray-300'>
          아직 예보가 나오지 않은 날짜예요. 과거 {day.sampleYears}년 동안 같은
          날짜의 기록으로 계산한 예상치이며, 비 올 확률은 그중 1mm 이상 비나
          눈이 온 해의 비율이에요. 실제 예보는 여행 16일 전부터 확인할 수
          있어요.
        </p>
      )}
    </article>
  );
}
