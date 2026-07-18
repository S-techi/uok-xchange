 import { NavLink } from 'react-router-dom';
import { Home, PlusCircle, MessageCircle, User } from 'lucide-react';

function BottomNav() {
  const linkStyle = ({ isActive }) => ({
    textDecoration: 'none',
    color: isActive ? 'var(--accent-end)' : 'var(--text-muted)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3px',
    fontSize: '11px'
  });

  return (
    <div style={{
      borderTop: '1px solid var(--border)',
      background: 'var(--surface)',
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 100
    }}>
      <div className="app-container" style={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '10px 24px'
      }}>
        <NavLink to="/" style={linkStyle}>
          <Home size={20} />
          Home
        </NavLink>
        <NavLink to="/post" style={linkStyle}>
          <PlusCircle size={20} />
          Post
        </NavLink>
        <NavLink to="/chat" style={linkStyle}>
          <MessageCircle size={20} />
          Chats
        </NavLink>
        <NavLink to="/profile" style={linkStyle}>
          <User size={20} />
          Profile
        </NavLink>
      </div>
    </div>
  );
}

export default BottomNav;