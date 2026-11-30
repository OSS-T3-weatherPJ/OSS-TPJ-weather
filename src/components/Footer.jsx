// 데이터 제공처 표기. Open-Meteo(CC BY 4.0)와 OpenStreetMap(ODbL)은 출처 표시가 필요하다.
export function Footer() {
  return (
    <footer className='mt-6 text-center text-xs text-gray-800 dark:text-gray-300'>
      날씨 데이터:{' '}
      <a
        href='https://open-meteo.com/'
        target='_blank'
        rel='noreferrer'
        className='underline'
      >
        Open-Meteo
      </a>{' '}
      · 지명 검색:{' '}
      <a
        href='https://photon.komoot.io/'
        target='_blank'
        rel='noreferrer'
        className='underline'
      >
        Photon
      </a>
      ,{' '}
      <a
        href='https://www.openstreetmap.org/copyright'
        target='_blank'
        rel='noreferrer'
        className='underline'
      >
        © OpenStreetMap 기여자
      </a>
    </footer>
  );
}
