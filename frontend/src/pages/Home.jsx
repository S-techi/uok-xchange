 import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useSearch } from '../context/SearchContext';
import { getCampusLabel } from '../utils/campus';

const campuses = [
  { value: '', label: 'All' },
  { value: 'main', label: 'Main Campus' },
  { value: 'kericho_town', label: 'Town Campus' },
  { value: 'kapkatet', label: 'Kapkatet Campus' }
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

const types = [
  { value: '', label: 'All' },
  { value: 'barter', label: '🔄 Swap' },
  { value: 'sale', label: '💰 Cash' }
];

function Home() {
  const { searchTerm, listings, setListings } = useSearch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCampus, setSelectedCampus] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');

  useEffect(() => {
    fetchListings();
  }, [selectedCampus, selectedCategory, selectedType]);

  async function fetchListings() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedCampus) params.campus = selectedCampus;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedType) params.listing_type = selectedType;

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

  const campusTabStyle = (active) => ({
    padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 500,
    cursor: 'pointer', whiteSpace: 'nowrap',
    background: active ? '#4a90d9' : '#1a1a1a', color: active ? '#fff' : '#ccc',
    border: active ? 'none' : '1px solid #333'
  });

  const categoryChipStyle = (active) => ({
    padding: '5px 12px', borderRadius: '999px', fontSize: '12px', cursor: 'pointer', whiteSpace: 'nowrap',
    background: active ? '#333' : 'transparent', color: active ? '#fff' : '#999', border: '1px solid #333'
  });

  // Small, compact buttons, as requested
  const typeChipStyle = (active) => ({
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    background: active ? '#4a90d9' : 'transparent',
    color: active ? '#fff' : '#999',
    border: '1px solid #333'
  });

  const sectionLabelStyle = { fontSize: '11px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' };

  const cardStyle = { background: '#1a1a1a', borderRadius: '12px', overflow: 'hidden', textDecoration: 'none', color: '#fff', display: 'block', position: 'relative' };

  return (
    <div>
      <h2 style={{ marginBottom: '4px' }}>Home Feed</h2>
      <p style={{ color: '#999', fontSize: '13px', marginTop: 0, marginBottom: '20px' }}>
        Swap or sell with verified comrades
      </p>

      <div style={sectionLabelStyle}>Campus</div>
      <div className="chip-row" style={{ padding: '0 0 16px' }}>
        {campuses.map((c) => (
          <span key={c.value} style={campusTabStyle(selectedCampus === c.value)} onClick={() => setSelectedCampus(c.value)}>
            {c.label}
          </span>
        ))}
      </div>

      <div style={sectionLabelStyle}>Category</div>
      <div className="chip-row" style={{ padding: '0 0 10px' }}>
        {categories.map((c) => (
          <span key={c.value} style={categoryChipStyle(selectedCategory === c.value)} onClick={() => setSelectedCategory(c.value)}>
            {c.label}
          </span>
        ))}
      </div>

      {/* Small Swap/Cash buttons, right below categories */}
      <div className="chip-row" style={{ padding: '0 0 20px' }}>
        {types.map((t) => (
          <span key={t.value} style={typeChipStyle(selectedType === t.value)} onClick={() => setSelectedType(t.value)}>
            {t.label}
          </span>
        ))}
      </div>

      {loading && <p>Loading listings...</p>}
      {error && <p style={{ color: '#e57373' }}>{error}</p>}
      {!loading && !error && visibleListings.length === 0 && <p style={{ color: '#999' }}>No listings match right now.</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '16px' }}>
        {visibleListings.map((listing) => {
          const coverPhoto = listing.photos && listing.photos.length > 0 ? listing.photos[0] : null;
          const isSale = listing.listing_type === 'sale';
          return (
            <Link to={`/listing/${listing.id}`} key={listing.id} style={cardStyle}>
              {/* Always-visible type badge, unless already filtered to that one type */}
              {!selectedType && (
                <span style={{
                  position: 'absolute',
                  top: '8px',
                  left: '8px',
                  fontSize: '10px',
                  fontWeight: 600,
                  padding: '3px 8px',
                  borderRadius: '999px',
                  background: isSale ? 'rgba(245,197,24,0.15)' : 'rgba(139,201,139,0.15)',
                  color: isSale ? '#f5c518' : '#8bc98b',
                  border: `1px solid ${isSale ? '#f5c518' : '#8bc98b'}`,
                  zIndex: 2
                }}>
                  {isSale ? '💰 Cash' : '🔄 Swap'}
                </span>
              )}

              <div style={{
                height: '120px', background: '#2a2a2a', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '32px', overflow: 'hidden'
              }}>
                {coverPhoto ? (
                  <img src={coverPhoto} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : '📦'}
              </div>
              <div style={{ padding: '10px' }}>
                <p style={{ fontSize: '13px', fontWeight: 500, margin: '0 0 4px' }}>{listing.title}</p>
                <p style={{ fontSize: '12px', color: '#999', margin: '0 0 6px' }}>{getCampusLabel(listing.campus)}</p>
                {isSale ? (
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#f5c518' }}>
                    KES {Number(listing.price).toLocaleString()}
                  </span>
                ) : (
                  listing.wants_in_return && (
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '999px', background: '#1e3a1e', color: '#8bc98b' }}>
                      Wants: {listing.wants_in_return}
                    </span>
                  )
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default Home;