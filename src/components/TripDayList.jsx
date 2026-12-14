import { useState } from 'react';
import { MdExpandMore } from 'react-icons/md';
import { WiRaindrop } from 'react-icons/wi';
import { useMetrics } from '../hooks/useMetrics';
import { describePlace } from '../services/geocoding';
import { formatKoreanRange, formatMonthDay } from '../utils/date';
import { formatNumber, formatPrecipitation } from '../utils/format';
import { isRainyDay, summarizeRain } from '../utils/rain';
import { isRainyTrip } from '../utils/recommend';
import { describeWeather } from '../utils/weatherCode';
import { AlternativePeriods } from './AlternativePeriods';
import { Stat } from './DayWeatherCard';
import { HourlyForecast } from './HourlyForecast';

/** 줄을 펼쳤을 때 보이는 그날의 상세 */
function DayDetail({ id, day, label }) {
  const { metrics } = useMetrics();
  const isForecast = day.source === 'forecast';

  return (
    <div id={id} className='d-flex flex-column gap-3 px-3 pb-3'>
      <dl className='row row-cols-3 g-2 mb-0'>
        <Stat label='날씨' value={isForecast ? label : `주로 ${label}`} />
        <Stat
          label={isForecast ? '강수량' : '평균 강수량'}
          value={formatPrecipitation(day.precipitationSum)}
        />
        <Stat
          label='최대 풍속'
          value={`${formatNumber(day.windSpeedMax)} ${metrics.wind}`}
        />
      </dl>
      {isForecast ? (
        <HourlyForecast hours={day.hourly} title={null} />
      ) : (
        <p className='small text-body-secondary mb-0'>
          아직 예보가 나오지 않은 날짜예요. 과거 {day.sampleYears}년 동안 같은
          날짜의 기록으로 계산한 예상치예요.
        </p>
      )}
    </div>
  );
}

/** 날짜 하나의 한 줄. 누르면 상세가 펼쳐진다. */
function DayRow({ day, open, onToggle }) {
  const { label, Icon } = describeWeather(day.weatherCode);
  const rainy = isRainyDay(day);
  const detailId = `day-detail-${day.date}`;

  return (
    // 비 오는 날은 줄 전체를 파란 배경(list-group-item-primary)으로 강조한다.
    <li
      className={`list-group-item p-0 ${rainy ? 'list-group-item-primary' : ''}`}
    >
      <button
        type='button'
        className='day-row w-100 d-flex align-items-center gap-2 border-0 bg-transparent text-start px-3 py-2'
        aria-expanded={open}
        aria-controls={detailId}
        onClick={() => onToggle(day.date)}
      >
        <span className='day-row-date'>
          <span className='d-block fw-semibold'>
            {formatMonthDay(day.date)}
          </span>
          <span className='d-block small text-body-secondary'>
            {day.source === 'forecast' ? '예보' : '통계'}
          </span>
        </span>
        <Icon size='2.25rem' className='flex-shrink-0' aria-hidden='true' />
        {/* 좁은 화면에서는 날씨 설명을 숨기고 아이콘만 보여준다(스크린리더는 읽는다). */}
        <span className='flex-grow-1 text-truncate'>
          <span className='d-none d-sm-inline'>{label}</span>
          <span className='visually-hidden d-sm-none'>{label}</span>
        </span>
        <span className='day-row-temp text-nowrap fw-semibold'>
          <span className='visually-hidden'>최고 </span>
          {formatNumber(day.tempMax, '°')}
          <span className='mx-1 text-body-tertiary' aria-hidden='true'>
            /
          </span>
          <span className='visually-hidden'>최저 </span>
          <span className='text-body-secondary'>
            {formatNumber(day.tempMin, '°')}
          </span>
        </span>
        <span className='day-row-rain text-nowrap'>
          {rainy && (
            <span className='badge text-bg-primary me-1'>
              비<span className='visually-hidden'> 오는 날</span>
            </span>
          )}
          <span className='small text-primary-emphasis'>
            <WiRaindrop size='1.25rem' aria-hidden='true' />
            <span className='visually-hidden'>비 올 확률 </span>
            {formatNumber(day.precipitationProbability, '%')}
          </span>
        </span>
        <MdExpandMore
          size='1.25rem'
          className={`day-row-chevron flex-shrink-0 ${open ? 'open' : ''}`}
          aria-hidden='true'
        />
      </button>
      {open && <DayDetail id={detailId} day={day} label={label} />}
    </li>
  );
}

/**
 * 여러 날 여행의 결과: 요약, 비가 많을 때의 대체 기간 추천, 날짜별 한 줄 목록.
 * 펼친 날짜는 배열 state로 관리한다(수업 예제처럼 배열을 직접 바꾸지 않고 새 배열을 만든다).
 *
 * 여러 여행지 일정에서는 여행지마다 자기 구간(days)으로 하나씩 쓴다.
 * 대체 기간 추천은 여행지가 한 곳일 때만 보여주므로, 여러 여행지 일정에서는 showAlternatives를 끈다.
 */
export function TripDayList({ place, days, showAlternatives = true }) {
  const { metrics } = useMetrics();
  const [openDates, setOpenDates] = useState([]);
  const { total, rainy, percent } = summarizeRain(days);
  const startDate = days[0].date;
  const endDate = days[days.length - 1].date;
  const rainyTrip = isRainyTrip(rainy, total);
  const recommend = rainyTrip && showAlternatives;

  const toggle = (date) => {
    setOpenDates((prev) =>
      prev.includes(date) ? prev.filter((d) => d !== date) : [...prev, date],
    );
  };

  return (
    <section className='card border-0 shadow-sm overflow-hidden'>
      <div className='card-body p-4 d-flex flex-column gap-3'>
        <header className='text-center'>
          <h2 className='fs-3 fw-bold mb-0'>{place.name}</h2>
          <p className='small text-body-secondary mb-2'>
            {describePlace(place)}
          </p>
          <p className='fw-semibold mb-0'>
            {formatKoreanRange(startDate, endDate)} · {total}일
          </p>
        </header>
        <div className='rounded-3 bg-body-tertiary p-2 text-center'>
          <p className='fs-5 mb-0'>
            {total}일 중 비 오는 날 <strong>{rainy}일</strong> ({percent}%)
          </p>
          {!rainyTrip && (
            <p className='small text-body-secondary mb-0'>
              비 걱정은 크지 않아요.
            </p>
          )}
        </div>
        {recommend && (
          <AlternativePeriods
            place={place}
            startDate={startDate}
            endDate={endDate}
          />
        )}
        <p className='small text-body-secondary text-center mb-0'>
          기온은 최고/최저(°{metrics.temperature})예요. 줄을 누르면 자세한
          날씨를 볼 수 있어요.
        </p>
      </div>
      <ul className='list-group list-group-flush border-top'>
        {days.map((day) => (
          <DayRow
            key={day.date}
            day={day}
            open={openDates.includes(day.date)}
            onToggle={toggle}
          />
        ))}
      </ul>
    </section>
  );
}
