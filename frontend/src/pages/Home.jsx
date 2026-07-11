 import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';

const campuses = [
  { value: '', label: 'All campuses' },
  { value: 'main', label: 'Main Campus' },
  { value: 'kericho_town', label: 'Kericho Town' },
  { value: 'kapkatet', label: 'Kapkatet' }
];

const categories = [
  { value: '', label: 'All' },
  { value: 'books', label: 'Books' },
  { value: 'course_gear', label: 'Course Gear' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'kitchenware', label: 'Kitchenware' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'household', label: 'Household' },
  { value: 'food', label: 'Food' },
  { value: 'skills', label: 'Skills & Services' },
  { value: 'transport', label: 'Transport' },
  { value: 'other', label: 'Other' }
];

function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCampus, setSelectedCampus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchWrapperRef = useRef(null);

  useEffect(() => {
    fetchListings();
  }, [selectedCampus, selectedCategory]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function fetchListings() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedCampus) params.campus = selectedCampus;
      if (selectedCategory) params.category = selectedCategory;

      const res = await api.get('/listings', { params });
      setListings(res.data);
    } catch (err) {
      setError('Could not load listings. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  const visibleListings = listings.filter((listing) =>
    listing.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Up to 5 unique matching titles, shown as tappable suggestions while typing
  const suggestions = searchTerm.trim()
    ? [...new Set(
        listings
          .filter((l) => l.title.toLowerCase().includes(searchTerm.toLowerCase()))
          .map((l) => l.title)
      )].slice(0, 5)
    : [];

  const tabStyle = (active) => ({
    padding: '6px 14px',
    borderRadius: '999px',
    fontSize: '13px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    background: active ? '#4a90d9' : 'transparent',
    color: active ? '#fff' : '#aaa',
    border: active ? 'none' : '1px solid #444'
  });

  const cardStyle = {
    background: '#1a1a1a',
    borderRadius: '12px',
    overflow: 'hidden',
    textDecoration: 'none',
    color: '#fff',
    display: 'block'
  };

  return (
    <div>
      <h2 style={{ marginBottom: '4px' }}>Home Feed</h2>
      <p style={{ color: '#999', fontSize: '13px', marginTop: 0 }}>
        Swap items and skills with verified comrades
      </p>

      {/* Search bar with trigger button and live suggestions */}
      <div ref={searchWrapperRef} style={{ position: 'relative', margin: '8px 0' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Search books, gadgets, skills..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            style={{
              flex: 1,
              padding: '10px 14px',
              background: '#1a1a1a',
              border: '1px solid #333',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
          <button
            type="button"
            onClick={() => setShowSuggestions(false)}
            style={{
              width: '42px',
              background: '#4a90d9',
              border: 'none',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '16px',
              cursor: 'pointer'
            }}
            aria-label="Search"
          >
            🔍
          </button>
        </div>

        {/* Suggestions dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: '50px',
            background: '#1e1e1e',
            border: '1px solid #333',
            borderRadius: '8px',
            marginTop: '4px',
            zIndex: 10,
            overflow: 'hidden'
          }}>
            {suggestions.map((title) => (
              <div
                key={title}
                onClick={() => {
                  setSearchTerm(title);
                  setShowSuggestions(false);
                }}
                style={{
                  padding: '10px 14px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  borderBottom: '1px solid #2a2a2a'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#2a2a2a')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                🔍 {title}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Campus tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '8px 0' }}>
        {campuses.map((c) => (
          <span
            key={c.value}
            style={tabStyle(selectedCampus === c.value)}
            onClick={() => setSelectedCampus(c.value)}
          >
            {c.label}
          </span>
        ))}
      </div>

      {/* Category chips */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '4px 0 16px' }}>
        {categories.map((c) => (
          <span
            key={c.value}
            style={tabStyle(selectedCategory === c.value)}
            onClick={() => setSelectedCategory(c.value)}
          >
            {c.label}
          </span>
        ))}
      </div>

      {loading && <p>Loading listings...</p>}
      {error && <p style={{ color: '#e57373' }}>{error}</p>}

      {!loading && !error && visibleListings.length === 0 && (
        <p style={{ color: '#999' }}>No listings match right now.</p>
      )}

      {/* Listings grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
        gap: '12px'
      }}>
        {visibleListings.map((listing) => (
          <Link to={`/listing/${listing.id}`} key={listing.id} style={cardStyle}>
            <div style={{
              height: '90px',
              background: '#2a2a2a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px'
            }}>
              📦
            </div>
            <div style={{ padding: '8px' }}>
              <p style={{ fontSize: '13px', fontWeight: 500, margin: '0 0 4px' }}>
                {listing.title}
              </p>
              <p style={{ fontSize: '11px', color: '#999', margin: '0 0 6px' }}>
                {listing.campus.replace('_', ' ')}
              </p>
              {listing.wants_in_return && (
                <span style={{
                  fontSize: '10px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: '#1e3a1e',
                  color: '#8bc98b'
                }}>
                  Wants: {listing.wants_in_return}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Home;