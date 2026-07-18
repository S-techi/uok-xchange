 import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, LayoutGrid, BookOpen, Wrench, Sofa, ChefHat, Laptop, Shirt,
  Home as HomeIcon, UtensilsCrossed, GraduationCap, Bike, Package,
  Repeat, Coins, PlusCircle, Compass
} from 'lucide-react';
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
  { value: '', label: 'All', Icon: LayoutGrid },
  { value: 'books', label: 'Books', Icon: BookOpen },
  { value: 'course_gear', label: 'Course Gear', Icon: Wrench },
  { value: 'furniture', label: 'Furniture', Icon: Sofa },
  { value: 'kitchenware', label: 'Kitchenware', Icon: ChefHat },
  { value: 'electronics', label: 'Electronics', Icon: Laptop },
  { value: 'clothing', label: 'Clothing', Icon: Shirt },
  { value: 'household', label: 'Household', Icon: HomeIcon },
  { value: 'food', label: 'Food', Icon: UtensilsCrossed },
  { value: 'skills', label: 'Skills & Services', Icon: GraduationCap },
  { value: 'transport', label: 'Transport', Icon: Bike },
  { value: 'other', label: 'Other', Icon: Package }
];

const types = [
  { value: '', label: 'All' },
  { value: 'barter', label: 'Swap', Icon: Repeat },
  { value: 'sale', label: 'Cash', Icon: Coins }
];

function categoryIconFor(value) {
  const found = categories.find((c) => c.value === value);
  return found ? found.Icon : Package;
}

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
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '8px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    background: active ? 'linear-gradient(90deg, var(--accent-start), var(--accent-end))' : 'var(--surface)',
    color: active ? '#fff' : '#ccc',
    border: active ? 'none' : '1px solid var(--border)'
  });

  const categoryChipStyle = (active) => ({
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '7px 14px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    background: active ? 'var(--accent-solid)' : 'var(--surface)',
    color: active ? '#fff' : '#aaa',
    border: '1px solid var(--border)'
  });

  const typeChipStyle = (active) => ({
    display: 'flex', alignItems: 'center', gap: '5px',
    padding: '5px 12px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    background: active ? 'linear-gradient(90deg, var(--accent-start), var(--accent-end))' : 'var(--surface)',
    color: active ? '#fff' : '#999',
    border: '1px solid var(--border)'
  });

  const sectionLabelStyle = {
    fontSize: '11px',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px'
  };

  return (
    <div>
      {/* Hero box — compact, no badge, hoverable */}
      <div className="hero-box" style={{
        background: 'linear-gradient(135deg, rgba(124,92,255,0.14), rgba(34,193,195,0.08))',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '18px 20px 18px',
        marginBottom: '20px',
        cursor: 'default'
      }}>
        <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 10px' }}>
          Home <span className="gradient-text">Feed</span>
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '520px', margin: '0 0 22px', lineHeight: 1.6 }}>
          Swap or sell with verified comrades. Trade textbooks for airtime, gadgets for skills — all on your campus.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/post" style={{ textDecoration: 'none' }}>
            <button className="gradient-bg" style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '11px 20px', border: 'none', borderRadius: '10px',
              color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
            }}>
              <PlusCircle size={16} /> Post a listing
            </button>
          </Link>
          <button
            onClick={() => document.getElementById('listings-grid')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '11px 20px', border: '1px solid var(--border)', borderRadius: '10px',
              background: 'transparent', color: 'var(--text)', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
            }}
          >
            <Compass size={16} /> Browse listings
          </button>
        </div>
      </div>

      <div style={sectionLabelStyle}>Campus</div>
      <div className="chip-row" style={{ padding: '0 0 16px' }}>
        {campuses.map((c) => (
          <span key={c.value} style={campusTabStyle(selectedCampus === c.value)} onClick={() => setSelectedCampus(c.value)}>
            {c.value && <MapPin size={13} />} {c.label}
          </span>
        ))}
      </div>

      <div style={sectionLabelStyle}>Category</div>
      <div className="chip-row" style={{ padding: '0 0 10px' }}>
        {categories.map((c) => (
          <span key={c.value} style={categoryChipStyle(selectedCategory === c.value)} onClick={() => setSelectedCategory(c.value)}>
            <c.Icon size={14} /> {c.label}
          </span>
        ))}
      </div>

      <div style={sectionLabelStyle}>Deal Type</div>
      <div className="chip-row" style={{ padding: '0 0 20px' }}>
        {types.map((t) => (
          <span key={t.value} style={typeChipStyle(selectedType === t.value)} onClick={() => setSelectedType(t.value)}>
            {t.Icon && <t.Icon size={13} />} {t.label}
          </span>
        ))}
      </div>

      {loading && <p>Loading listings...</p>}
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
      {!loading && !error && visibleListings.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No listings match right now.</p>}

      <div id="listings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
        {visibleListings.map((listing) => {
          const coverPhoto = listing.photos && listing.photos.length > 0 ? listing.photos[0] : null;
          const isSale = listing.listing_type === 'sale';
          const CatIcon = categoryIconFor(listing.category);

          return (
            <Link
              to={`/listing/${listing.id}`}
              key={listing.id}
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                textDecoration: 'none',
                color: '#fff',
                display: 'block',
                position: 'relative',
                border: '1px solid var(--border)',
                background: isSale ? 'var(--cash-tint)' : 'var(--swap-tint)'
              }}
            >
              {!selectedType && (
                <span style={{
                  position: 'absolute', top: '10px', left: '10px',
                  display: 'flex', alignItems: 'center', gap: '4px',
                  fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3px',
                  padding: '4px 9px', borderRadius: '999px',
                  background: isSale ? 'rgba(124,92,255,0.18)' : 'rgba(34,193,195,0.18)',
                  color: isSale ? 'var(--cash)' : 'var(--swap)',
                  border: `1px solid ${isSale ? 'var(--cash)' : 'var(--swap)'}`,
                  zIndex: 2
                }}>
                  {isSale ? <Coins size={11} /> : <Repeat size={11} />}
                  {isSale ? 'Cash' : 'Swap'}
                </span>
              )}

              <div style={{
                height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'
              }}>
                {coverPhoto ? (
                  <img src={coverPhoto} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{
                    width: '54px', height: '54px', borderRadius: '14px',
                    background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <CatIcon size={26} color={isSale ? 'var(--cash)' : 'var(--swap)'} strokeWidth={1.6} />
                  </div>
                )}
              </div>

              <div style={{ padding: '12px' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, margin: '0 0 4px' }}>{listing.title}</p>
                <p style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                  fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 8px'
                }}>
                  <MapPin size={11} /> {getCampusLabel(listing.campus)}
                </p>
                {isSale ? (
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--cash)' }}>
                    KES {Number(listing.price).toLocaleString()}
                  </span>
                ) : (
                  listing.wants_in_return && (
                    <span style={{ fontSize: '11px', padding: '3px 9px', borderRadius: '999px', background: 'rgba(34,193,195,0.14)', color: 'var(--swap)' }}>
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