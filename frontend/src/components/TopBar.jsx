import { Link } from 'react-router-dom';

function TopBar() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 16px',
      borderBottom: '1px solid #333',
      background: '#1a1a1a',
      color: '#fff'
    }}>
      <Link to="/" style={{ textDecoration: 'none', color: '#fff', fontWeight: 'bold', fontSize: '18px' }}>
        UoK Xchange
      </Link>
      <Link to="/profile" style={{ textDecoration: 'none', color: '#fff' }}>
        Profile
      </Link>
    </div>
  );
}

export default TopBar;