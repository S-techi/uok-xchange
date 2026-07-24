 import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { Repeat, Search } from 'lucide-react';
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
    <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
      <div className="app-container" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '28px',
        padding: '14px 24px'
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
          <div className="gradient-bg" style={{
            width: '34px', height: '34px', borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Repeat size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '19px', color: 'var(--text)' }}>UoK Xchange</span>
        </Link>

        <div ref={wrapperRef} style={{ position: 'relative', flex: 1, maxWidth: '640px' }}>
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }} />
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
                padding: '11px 16px 11px 40px',
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: '999px 0 0 999px',
                color: 'var(--text)',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
            />
            <button
              type="button"
              onClick={goToSearch}
              className="gradient-bg"
              style={{
                padding: '0 24px',
                height: '41px',
                border: 'none',
                borderRadius: '0 999px 999px 0',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              Search
            </button>
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0,
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: '10px', marginTop: '4px', zIndex: 20, overflow: 'hidden',
              boxShadow: '0 4px 14px rgba(0,0,0,0.08)'
            }}>
              {suggestions.map((title) => (
                <div
                  key={title}
                  onClick={() => {
                    setSearchTerm(title);
                    setShowSuggestions(false);
                    if (!isHome) navigate('/');
                  }}
                  style={{ padding: '10px 14px', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-2)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {title}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginLeft: 'auto', flexShrink: 0 }}>
          {loading ? null : user ? (
            <Link to="/profile" style={{
              display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'var(--text)', whiteSpace: 'nowrap'
            }}>
              <div className="gradient-bg" style={{
                width: '34px', height: '34px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: 600, overflow: 'hidden'
              }}>
                {user.profile_photo_url ? (
                  <img src={user.profile_photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ color: '#fff' }}>{firstName?.[0]?.toUpperCase() || '?'}</span>
                )}
              </div>
              <span style={{ fontSize: '14px' }}>Welcome, {firstName}</span>
            </Link>
          ) : (
            <Link to="/signup" style={{ textDecoration: 'none' }}>
              <button className="highlight-bg" style={{
                padding: '9px 22px', border: 'none', borderRadius: '999px',
                color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
              }}>
                Sign In
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default TopBar;