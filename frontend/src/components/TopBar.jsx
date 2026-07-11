 import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useSearch } from '../context/SearchContext';
import { useAuth } from '../context/AuthContext';

function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { searchTerm, setSearchTerm, listings } = useSearch();
  const { user, loading } = useAuth();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef(null);

  const isHome = location.pathname === '/';

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = searchTerm.trim()
    ? [...new Set(
        listings
          .filter((l) => l.title.toLowerCase().includes(searchTerm.toLowerCase()))
          .map((l) => l.title)
      )].slice(0, 5)
    : [];

  function goToSearch() {
    setShowSuggestions(false);
    if (!isHome) navigate('/');
  }

  const firstName = user?.name?.split(' ')[0];

  return (
    <div style={{ borderBottom: '1px solid #333', background: '#1a1a1a' }}>
      <div className="app-container" style={{ padding: '16px 24px 0' }}>

        {/* Row 1: logo + profile */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/" style={{ textDecoration: 'none', color: '#fff', fontWeight: 'bold', fontSize: '20px', whiteSpace: 'nowrap' }}>
            UoK Xchange
          </Link>

          <div>
            {loading ? null : user ? (
              <Link to="/profile" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                color: '#fff',
                whiteSpace: 'nowrap'
              }}>
                <div style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: user.profile_photo_url ? 'transparent' : '#4a90d9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 500,
                  overflow: 'hidden'
                }}>
                  {user.profile_photo_url ? (
                    <img src={user.profile_photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    firstName?.[0]?.toUpperCase() || '?'
                  )}
                </div>
                <span style={{ fontSize: '14px' }}>Welcome, {firstName}</span>
              </Link>
            ) : (
              <Link to="/signup" style={{ textDecoration: 'none' }}>
                <button style={{
                  padding: '9px 20px',
                  background: 'transparent',
                  border: '1px solid #4a90d9',
                  borderRadius: '6px',
                  color: '#4a90d9',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}>
                  Sign In
                </button>
              </Link>
            )}
          </div>
        </div>

        {/* Row 2: full-width search */}
        <div ref={wrapperRef} style={{ position: 'relative', margin: '14px 0 16px' }}>
          <div style={{ display: 'flex' }}>
            <input
              type="text"
              placeholder="Search books, gadgets, skills..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowSuggestions(true);
                if (!isHome) navigate('/');
              }}
              onFocus={() => setShowSuggestions(true)}
              style={{
                flex: 1,
                padding: '12px 16px',
                background: '#2a2a2a',
                border: '1px solid #444',
                borderRadius: '6px 0 0 6px',
                color: '#fff',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
            <button
              type="button"
              onClick={goToSearch}
              style={{
                padding: '0 26px',
                background: '#4a90d9',
                border: 'none',
                borderRadius: '0 6px 6px 0',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              Search
            </button>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              background: '#1e1e1e',
              border: '1px solid #333',
              borderRadius: '8px',
              marginTop: '4px',
              zIndex: 20,
              overflow: 'hidden'
            }}>
              {suggestions.map((title) => (
                <div
                  key={title}
                  onClick={() => {
                    setSearchTerm(title);
                    setShowSuggestions(false);
                    if (!isHome) navigate('/');
                  }}
                  style={{ padding: '10px 14px', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #2a2a2a' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#2a2a2a')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {title}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default TopBar;