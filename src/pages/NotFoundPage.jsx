import { Link } from 'react-router-dom';

/** 정해 둔 주소가 아닐 때(*) 보여주는 404 페이지 */
export function NotFoundPage() {
  return (
    <section className='card border-0 shadow-sm'>
      <div className='card-body p-4 text-center'>
        <h2 className='fs-3 fw-bold'>404: 페이지를 찾을 수 없어요</h2>
        <p className='text-body-secondary'>
          주소가 바뀌었거나 잘못 입력된 것 같아요.
        </p>
        <Link to='/' className='btn btn-primary'>
          처음으로 가기
        </Link>
      </div>
    </section>
  );
}
