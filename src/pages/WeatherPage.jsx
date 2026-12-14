import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AddDestination } from '../components/AddDestination';
import { ItineraryResult } from '../components/ItineraryResult';
import { TripResult } from '../components/TripResult';
import { TripSearch } from '../components/TripSearch';
import { parseTripParams } from '../utils/tripParams';

/**
 * 결과 화면(/weather?name=…&lat=…&lon=…&start=…&end=…).
 * 여행 정보를 주소에서 읽기 때문에 새로고침하거나 링크를 공유해도 같은 결과가 나온다.
 * 여행지가 한 곳이면 날짜별 결과(TripResult)를, 여러 곳이면 일정 결과(ItineraryResult)를 보여준다.
 */
export function WeatherPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.toString();

  // 여행지별 일수를 직접 옮기면 주소의 move만 바뀐다. 그때는 날씨를 다시 받거나 폼을 새로 만들지 않도록
  // move를 뺀 주소(tripQuery)로 여행을 읽고 key를 만든다. move는 따로 읽어 결과에 넘긴다.
  const tripQuery = useMemo(() => {
    const params = new URLSearchParams(query);
    params.delete('move');
    return params.toString();
  }, [query]);

  // 주소(tripQuery)가 바뀔 때만 trip을 새로 만든다.
  // 렌더링마다 새 객체를 만들면 useTripWeather의 useEffect가 계속 다시 실행된다.
  const {
    place,
    places,
    startDate,
    endDate,
    error: addressError,
  } = useMemo(
    () => parseTripParams(new URLSearchParams(tripQuery)),
    [tripQuery],
  );
  const { moves } = useMemo(
    () => parseTripParams(new URLSearchParams(query)),
    [query],
  );
  const trip = useMemo(
    () => (addressError ? null : { place, places, startDate, endDate }),
    [place, places, startDate, endDate, addressError],
  );

  return (
    <div className='d-flex flex-column gap-3'>
      {/* key: 뒤로 가기나 추천 기간 보기로 주소가 바뀌면 폼과 결과를 그 주소로 새로 만든다.
          같은 부모 안에서 key가 겹치면 안 되므로 둘의 key를 다르게 만든다. */}
      <TripSearch
        key={`search:${tripQuery}`}
        initialPlace={place}
        initialStartDate={startDate}
        initialEndDate={endDate}
        otherPlaces={places.slice(1)}
      />

      {addressError && (
        <div role='alert' className='alert alert-warning shadow-sm mb-0'>
          {addressError}
        </div>
      )}

      {trip && places.length === 1 && (
        <>
          <section
            key={`add:${tripQuery}`}
            className='card border-0 shadow-sm'
            aria-label='여행지 추가'
          >
            <div className='card-body px-4 py-3'>
              <AddDestination
                places={places}
                startDate={startDate}
                endDate={endDate}
              />
            </div>
          </section>
          <TripResult key={`result:${tripQuery}`} trip={trip} />
        </>
      )}

      {trip && places.length > 1 && (
        <ItineraryResult
          key={`itinerary:${tripQuery}`}
          trip={trip}
          moves={moves}
        />
      )}
    </div>
  );
}
