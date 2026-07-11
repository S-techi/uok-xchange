 import { NavLink } from 'react-router-dom';

function BottomNav() {
  const linkStyle = ({ isActive }) => ({
    textDecoration: 'none',
    color: isActive ? '#4a90d9' : '#999',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    fontSize: '12px'
  });

  return (
    <div style={{
      borderTop: '1px solid #333',
      background: '#1a1a1a',
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0
    }}>
      <div className="app-container" style={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '10px 5%'
      }}>
        <NavLink to="/" style={linkStyle}>Home</NavLink>
        <NavLink to="/post" style={linkStyle}>Post</NavLink>
        <NavLink to="/chat" style={linkStyle}>Chats</NavLink>
        <NavLink to="/profile" style={linkStyle}>Profile</NavLink>
      </div>
    </div>
  );
}

export default BottomNav;