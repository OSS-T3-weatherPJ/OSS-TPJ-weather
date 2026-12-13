import { Link } from 'react-router-dom';
import { TripSearch } from '../components/TripSearch';
import { MAX_TRIP_DAYS } from '../constants';
import { FORECAST_DAYS } from '../services/weather';

/** 첫 화면(/): 여행지와 기간을 입력받는다. */
export function HomePage() {
  return (
    <div className='d-flex flex-column gap-3'>
      <TripSearch />
      <p className='rounded-3 bg-body bg-opacity-75 p-3 text-center mb-0'>
        여행지와 기간(최대 {MAX_TRIP_DAYS}일)을 입력하면 날짜별 날씨를
        알려드려요.
        <br />
        {FORECAST_DAYS}일 안의 날짜는 예보로, 그보다 먼 날짜는 과거 기록으로
        예상해요.{' '}
        <Link to='/about' className='text-nowrap'>
          계산 방식 보기
        </Link>
      </p>
    </div>
  );
}
