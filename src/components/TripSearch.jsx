import { useNavigate } from 'react-router-dom';
import { tripToSearchParams } from '../utils/tripParams';
import { TripForm } from './TripForm';

/**
 * 여행 정보 입력 카드. 제출하면 결과 페이지(/weather?...)로 이동한다.
 * 검색 페이지와 결과 페이지가 함께 쓴다.
 */
export function TripSearch({ initialPlace, initialStartDate = '', initialEndDate = initialStartDate, }) {
  const navigate = useNavigate();

  const handleSubmit = (trip) => {
    navigate(`/weather?${tripToSearchParams(trip)}`);
  };

  return (
    <section className='card border-0 shadow-sm' aria-label='여행 정보 입력'>
      <div className='card-body p-4'>
        <TripForm
          initialPlace={initialPlace}
          initialStartDate={initialStartDate}
          initialEndDate={initialEndDate}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}
