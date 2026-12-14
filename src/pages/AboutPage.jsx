import { Link } from 'react-router-dom';
import {
  APP_NAME,
  CLIMATE_YEARS,
  MAX_DAYS_AHEAD,
  MAX_DESTINATIONS,
  MAX_TRIP_DAYS,
  RAIN_MM_THRESHOLD,
  RAINY_PROBABILITY_THRESHOLD,
  RAINY_TRIP_PERCENT,
  RECOMMEND_COUNT,
  RECOMMEND_RANGE_DAYS,
  REPO_URL,
} from '../constants';
import { FORECAST_DAYS } from '../services/weather';

const ORIGINAL_REPO_URL = 'https://github.com/DzmitryUr/weather-app-react';

// 숫자는 constants.js에서 가져와서 기준을 바꾸면 이 설명도 함께 바뀐다.
/** 서비스 소개(/about): 날씨를 구하는 방법과 데이터 출처 */
export function AboutPage() {
  return (
    <article className='card border-0 shadow-sm'>
      <div className='card-body p-4'>
        <h2 className='fs-3 fw-bold mb-3'>{APP_NAME} 소개</h2>
        <p>
          여행지와 기간을 입력하면 날짜별 날씨를 미리 알려주는 서비스예요.
          오늘부터 {MAX_DAYS_AHEAD}일 안에서 한 번에 최대 {MAX_TRIP_DAYS}일까지
          볼 수 있어요. 여러 도시를 도는 여행이면 여행지별 일수도 나눠 줘요.
        </p>

        <h3 className='fs-5 fw-bold mt-4'>날씨를 구하는 방법</h3>
        <dl className='mb-0'>
          <dt>
            예보{' '}
            <span className='badge rounded-pill bg-primary-subtle text-primary-emphasis'>
              오늘부터 {FORECAST_DAYS}일
            </span>
          </dt>
          <dd>
            Open-Meteo의 일별 예보를 그대로 보여줘요. 비 올 확률은 그날
            시간별 강수 확률 중 가장 높은 값이에요. 3시간 간격 날씨도 함께
            보여줘요.
          </dd>

          <dt>
            과거 {CLIMATE_YEARS}년 통계{' '}
            <span className='badge rounded-pill bg-warning-subtle text-warning-emphasis'>
              그보다 먼 날짜
            </span>
          </dt>
          <dd>
            아직 예보가 없는 날짜는 지난 {CLIMATE_YEARS}년 동안 같은 날짜의
            기록으로 예상해요.
            <ul className='mt-1'>
              <li>
                비 올 확률: {CLIMATE_YEARS}년 중 {RAIN_MM_THRESHOLD}mm 이상
                비나 눈이 온 해의 비율 (예: 4년이면 40%)
              </li>
              <li>최고·최저 기온, 강수량, 풍속: {CLIMATE_YEARS}년 평균</li>
              <li>날씨: 그해들에서 가장 자주 나타난 날씨</li>
              <li>2월 29일은 평년에 2월 28일 기록을 써요.</li>
            </ul>
          </dd>

          <dt>비 오는 날</dt>
          <dd>비 올 확률이 {RAINY_PROBABILITY_THRESHOLD}% 이상인 날이에요.</dd>
        </dl>

        <h3 className='fs-5 fw-bold mt-4'>비가 적은 다른 기간 추천</h3>
        <p className='mb-1'>
          여행 기간 중 비 오는 날이 {RAINY_TRIP_PERCENT}% 이상이면, 앞뒤{' '}
          {RECOMMEND_RANGE_DAYS}일 안에서 길이가 같은 다른 기간을 찾아 줘요.
        </p>
        <ul>
          <li>
            비 오는 날이 {RAINY_TRIP_PERCENT}% 미만인 기간을 원래 날짜와 가까운
            순서로 최대 {RECOMMEND_COUNT}개 보여줘요.
          </li>
          <li>
            옮긴 날 수가 같으면 비 오는 날이 적은 기간, 평균 비 올 확률이 낮은
            기간, 날짜가 이른 기간 순서예요.
          </li>
          <li>
            그런 기간이 없으면 원래보다 비 오는 날이 적은 기간 중 가장 적은
            기간을 참고로 보여줘요.
          </li>
          <li>
            오늘 이전과 오늘부터 {MAX_DAYS_AHEAD}일 뒤 이후의 날짜는 찾지 않아요.
          </li>
          <li>여행지가 한 곳일 때만 찾아요.</li>
        </ul>

        <h3 className='fs-5 fw-bold mt-4'>여러 여행지 일정</h3>
        <p className='mb-1'>
          결과 화면에서 여행지를 최대 {MAX_DESTINATIONS}곳까지 더할 수 있어요.
          전체 여행 기간은 그대로 두고 여행지끼리 나눠 써요.
        </p>
        <ul>
          <li>
            가는 순서는 추가한 순서 그대로예요. 여행지마다 하루 이상 머물고,
            이동하는 날은 도착하는 여행지의 날로 세요.
          </li>
          <li>
            나눌 수 있는 모든 경우 중 비 오는 날이 가장 적은 나눔을 추천해요. 비
            오는 날 수가 같으면 평균 비 올 확률이 낮은 나눔, 일수가 고르게 나뉜
            나눔 순서예요.
          </li>
          <li>
            이동하는 날을 하루씩 옮겨 직접 조정할 수 있어요. 추천 나눔보다 비
            오는 날이 며칠 많은지 바로 알려줘요.
          </li>
          <li>
            날씨는 여행지마다 한 곳씩 차례로 받아요. 먼 날짜는 여행지마다 몇 초
            걸릴 수 있어요.
          </li>
        </ul>

        <h3 className='fs-5 fw-bold mt-4'>여행지 검색</h3>
        <p>
          나라를 먼저 고르면 그 나라 안에서만 지역을 찾아요. 대한민국은 국내
          지명을 잘 찾는 Photon으로, 다른 나라는 해외 지명을 한국어로 찾는
          Open-Meteo Geocoding으로 검색해요. 해외 지명은 한글로 안 나오면
          영문으로 찾아 보세요.
        </p>

        <h3 className='fs-5 fw-bold mt-4'>데이터 출처</h3>
        <ul>
          <li>
            날씨:{' '}
            <a href='https://open-meteo.com/' target='_blank' rel='noreferrer'>
              Open-Meteo
            </a>{' '}
            (CC BY 4.0)
          </li>
          <li>
            지명 검색:{' '}
            <a href='https://photon.komoot.io/' target='_blank' rel='noreferrer'>
              Photon
            </a>
            ,{' '}
            <a
              href='https://www.openstreetmap.org/copyright'
              target='_blank'
              rel='noreferrer'
            >
              © OpenStreetMap 기여자
            </a>{' '}
            (ODbL), Open-Meteo Geocoding (GeoNames, CC BY 4.0)
          </li>
        </ul>

        <h3 className='fs-5 fw-bold mt-4'>오픈소스</h3>
        <p>
          <a href={ORIGINAL_REPO_URL} target='_blank' rel='noreferrer'>
            DzmitryUr/weather-app-react
          </a>
          (MIT License)를 바탕으로 만들었어요. 소스 코드는{' '}
          <a href={REPO_URL} target='_blank' rel='noreferrer'>
            팀 저장소
          </a>
          에서 볼 수 있어요.
        </p>

        <Link to='/' className='btn btn-primary'>
          날씨 확인하러 가기
        </Link>
      </div>
    </article>
  );
}
