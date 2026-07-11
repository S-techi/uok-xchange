import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';
import BottomNav from './BottomNav';

function Layout() {
  return (
    <div style={{ minHeight: '100vh', background: '#121212', color: '#fff', paddingBottom: '70px' }}>
      <TopBar />
      <div style={{ padding: '16px' }}>
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

export default Layout;