import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';

/** 모든 페이지가 함께 쓰는 틀. 주소에 맞는 페이지가 <Outlet /> 자리에 들어간다. */
export function Layout() {
  return (
    <div className='container app-container py-4'>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
