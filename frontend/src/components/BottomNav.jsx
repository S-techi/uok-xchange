 import { NavLink } from 'react-router-dom';
import { Home, PlusCircle, MessageCircle, User } from 'lucide-react';

function BottomNav() {
  const linkStyle = ({ isActive }) => ({
    textDecoration: 'none',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3px',
    fontSize: '10px',
    color: '#fff',
    opacity: isActive ? 1 : 0.65,
    padding: '6px 14px',
    borderRadius: '10px',
    background: isActive ? 'var(--highlight)' : 'transparent'
  });

  return (
    <div style={{
      position: 'fixed',
      bottom: '18px',
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      zIndex: 100
    }}>
      <div className="gradient-bg" style={{
        display: 'flex',
        gap: '6px',
        padding: '8px 14px',
        borderRadius: '999px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
      }}>
        <NavLink to="/" style={linkStyle}>
          <Home size={18} />
          Home
        </NavLink>
        <NavLink to="/post" style={linkStyle}>
          <PlusCircle size={18} />
          Post
        </NavLink>
        <NavLink to="/chat" style={linkStyle}>
          <MessageCircle size={18} />
          Chats
        </NavLink>
        <NavLink to="/profile" style={linkStyle}>
          <User size={18} />
          Profile
        </NavLink>
      </div>
    </div>
  );
}

export default BottomNav;