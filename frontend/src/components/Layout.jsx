 import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';
import BottomNav from './BottomNav';

function Layout() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <TopBar />
      <div className="app-container" style={{ paddingBottom: '100px', position: 'relative', zIndex: 1 }}>
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

export default Layout;