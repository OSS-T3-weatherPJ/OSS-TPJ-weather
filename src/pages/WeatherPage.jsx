import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TripResult } from '../components/TripResult';
import { TripSearch } from '../components/TripSearch';
import { parseTripParams } from '../utils/tripParams';

/**
 * 결과 화면(/weather?name=…&lat=…&lon=…&start=…&end=…).
 * 여행 정보를 주소에서 읽기 때문에 새로고침하거나 링크를 공유해도 같은 결과가 나온다.
 */
export function WeatherPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.toString();

  // 주소(query)가 바뀔 때만 trip을 새로 만든다.
  // 렌더링마다 새 객체를 만들면 useTripWeather의 useEffect가 계속 다시 실행된다.
  const {
    place,
    startDate,
    endDate,
    error: addressError,
  } = useMemo(() => parseTripParams(new URLSearchParams(query)), [query]);
  const trip = useMemo(
    () => (addressError ? null : { place, startDate, endDate }),
    [place, startDate, endDate, addressError],
  );

  return (
    <div className='d-flex flex-column gap-3'>
      {/* key: 뒤로 가기나 추천 기간 보기로 주소가 바뀌면 폼과 결과를 그 주소로 새로 만든다.
          같은 부모 안에서 key가 겹치면 안 되므로 둘의 key를 다르게 만든다. */}
      <TripSearch
        key={`search:${query}`}
        initialPlace={place}
        initialStartDate={startDate}
        initialEndDate={endDate}
      />

      {addressError && (
        <div role='alert' className='alert alert-warning shadow-sm mb-0'>
          {addressError}
        </div>
      )}

      {trip && <TripResult key={`result:${query}`} trip={trip} />}
    </div>
  );
}
