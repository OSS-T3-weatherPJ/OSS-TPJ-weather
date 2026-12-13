import { useNavigate } from 'react-router-dom';
import { tripToSearchParams } from '../utils/tripParams';
import { TripForm } from './TripForm';

/**
 * 여행 정보 입력 카드. 제출하면 결과 페이지(/weather?...)로 이동한다.
 * 검색 페이지와 결과 페이지가 함께 쓴다.
 *
 * otherPlaces: 결과 화면에서 추가한 두 번째부터의 여행지. 폼은 첫 여행지와 기간만 바꾸고,
 * 제출하면 추가한 여행지는 그대로 뒤에 붙인다(일수는 결과 화면이 다시 나눈다).
 */
export function TripSearch({
  initialPlace,
  initialStartDate,
  initialEndDate,
  otherPlaces = [],
}) {
  const navigate = useNavigate();

  const handleSubmit = ({ place, startDate, endDate }) => {
    const places = [place, ...otherPlaces];
    navigate(`/weather?${tripToSearchParams({ places, startDate, endDate })}`);
  };

  return (
    <section className='card border-0 shadow-sm' aria-label='여행 정보 입력'>
      <div className='card-body p-4'>
        <TripForm
          initialPlace={initialPlace}
          initialStartDate={initialStartDate}
          initialEndDate={initialEndDate}
          minTripDays={1 + otherPlaces.length}
          onSubmit={handleSubmit}
        />
        {otherPlaces.length > 0 && (
          <p className='small text-body-secondary mt-3 mb-0'>
            위 칸은 첫 여행지와 전체 여행 기간이에요. 추가한 여행지(
            {otherPlaces.map((place) => place.name).join(', ')})는 그대로 두고
            여행지별 일수를 다시 나눠요.
          </p>
        )}
      </div>
    </section>
  );
}
