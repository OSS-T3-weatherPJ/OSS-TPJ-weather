// 데이터 제공처 표기. Open-Meteo(CC BY 4.0)와 OpenStreetMap(ODbL)은 출처 표시가 필요하다.
export function Footer() {
  return (
    <footer className='mt-4 text-center small text-body-emphasis'>
      날씨 데이터:{' '}
      <a
        href='https://open-meteo.com/'
        target='_blank'
        rel='noreferrer'
        className='link-body-emphasis'
      >
        Open-Meteo
      </a>{' '}
      · 지명 검색:{' '}
      <a
        href='https://photon.komoot.io/'
        target='_blank'
        rel='noreferrer'
        className='link-body-emphasis'
      >
        Photon
      </a>
      ,{' '}
      <a
        href='https://www.openstreetmap.org/copyright'
        target='_blank'
        rel='noreferrer'
        className='link-body-emphasis text-nowrap'
      >
        © OpenStreetMap 기여자
      </a>
    </footer>
  );
}
