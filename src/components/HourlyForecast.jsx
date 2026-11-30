import { WiRaindrop } from 'react-icons/wi';
import { describeWeather } from '../utils/weatherCode';

export function HourlyForecast({ hours }) {
  if (!hours?.length) return null;

  return (
    <section>
      <h3 className='mb-3 text-lg font-bold'>시간대별 날씨</h3>
      <ol className='grid grid-cols-4 gap-2 sm:grid-cols-8'>
        {hours.map((hour) => {
          const { label, Icon } = describeWeather(hour.weatherCode);
          return (
            <li
              key={hour.hour}
              className='flex flex-col items-center rounded-lg bg-gray-50 p-2 dark:bg-gray-700'
            >
              <span className='text-sm font-semibold'>{hour.hour}시</span>
              <Icon className='text-4xl' role='img' aria-label={label} />
              <span className='font-bold'>
                {Math.round(hour.temperature)}°
              </span>
              <span className='flex items-center text-xs text-blue-700 dark:text-blue-300'>
                <WiRaindrop className='text-lg' aria-hidden='true' />
                <span className='sr-only'>비 올 확률 </span>
                {hour.precipitationProbability ?? '-'}%
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
