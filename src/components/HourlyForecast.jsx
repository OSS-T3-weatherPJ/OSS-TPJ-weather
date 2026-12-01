import { WiRaindrop } from 'react-icons/wi';
import { describeWeather } from '../utils/weatherCode';

export function HourlyForecast({ hours }) {
  if (!hours?.length) return null;

  // 좁은 화면은 한 줄에 4칸(col-3), sm 이상은 8칸을 같은 너비(col-sm)로 나눈다.
  return (
    <section>
      <h3 className='fs-5 fw-bold mb-3'>시간대별 날씨</h3>
      <ol className='row g-2 list-unstyled mb-0'>
        {hours.map((hour) => {
          const { label, Icon } = describeWeather(hour.weatherCode);
          return (
            <li key={hour.hour} className='col-3 col-sm'>
              <div className='h-100 d-flex flex-column align-items-center rounded-3 bg-body-tertiary p-2'>
                <span className='small fw-semibold'>{hour.hour}시</span>
                <Icon size='2.25rem' role='img' aria-label={label} />
                <span className='fw-bold'>
                  {Math.round(hour.temperature)}°
                </span>
                <span className='small text-primary-emphasis d-flex align-items-center'>
                  <WiRaindrop size='1.25rem' aria-hidden='true' />
                  <span className='visually-hidden'>비 올 확률 </span>
                  {hour.precipitationProbability ?? '-'}%
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
