import { Link } from 'react-router-dom';
import { TripSearch } from '../components/TripSearch';

/** 첫 화면(/): 여행지와 날짜를 입력받는다. */
export function HomePage() {
  return (
    <div className='d-flex flex-column gap-3'>
      <TripSearch />
      <p className='rounded-3 bg-body bg-opacity-75 p-3 text-center mb-0'>
        여행지와 날짜를 입력하면 그날의 날씨를 알려드려요.
        <br />
        16일 안의 날짜는 예보로, 그보다 먼 날짜는 과거 기록으로 예상해요.{' '}
        <Link to='/about' className='text-nowrap'>
          계산 방식 보기
        </Link>
      </p>
    </div>
  );
}
