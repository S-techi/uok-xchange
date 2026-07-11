 import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { getCampusLabel } from '../utils/campus';

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    fetchListing();
  }, [id]);

  async function fetchListing() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/listings/${id}`);
      setListing(res.data);
      setActivePhoto(0);
    } catch (err) {
      setError('Could not load this listing.');
    } finally {
      setLoading(false);
    }
  }

  async function handleMessage() {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/signup');
      return;
    }

    setStarting(true);
    try {
      const res = await api.post('/chat/conversations', { listing_id: id });
      navigate(`/chat/${res.data.id}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Could not start a conversation.');
    } finally {
      setStarting(false);
    }
  }

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    background: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    cursor: 'pointer',
    marginTop: '16px'
  };

  const tagStyle = {
    fontSize: '11px',
    padding: '3px 10px',
    borderRadius: '999px',
    background: '#1a1a1a',
    color: '#aaa',
    marginRight: '8px'
  };

  if (loading) return <p>Loading listing...</p>;
  if (error) return <p style={{ color: '#e57373' }}>{error}</p>;
  if (!listing) return null;

  const photos = listing.photos || [];

  return (
    <div style={{ maxWidth: '520px' }}>
      <div onClick={() => navigate(-1)} style={{ cursor: 'pointer', color: '#999', marginBottom: '12px', fontSize: '14px' }}>
        ← Back
      </div>

      <div style={{
        height: '260px',
        background: '#1a1a1a',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '48px',
        marginBottom: photos.length > 1 ? '8px' : '16px',
        overflow: 'hidden'
      }}>
        {photos.length > 0 ? (
          <img src={photos[activePhoto]} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          '📦'
        )}
      </div>

      {photos.length > 1 && (
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto' }}>
          {photos.map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
              onClick={() => setActivePhoto(i)}
              style={{
                width: '56px',
                height: '56px',
                objectFit: 'cover',
                borderRadius: '8px',
                cursor: 'pointer',
                border: i === activePhoto ? '2px solid #4a90d9' : '2px solid transparent',
                opacity: i === activePhoto ? 1 : 0.6
              }}
            />
          ))}
        </div>
      )}

      <h2 style={{ marginBottom: '6px' }}>{listing.title}</h2>

      <div style={{ marginBottom: '12px' }}>
        <span style={tagStyle}>📍 {getCampusLabel(listing.campus)}</span>
        {listing.wants_in_return && (
          <span style={{ ...tagStyle, background: '#1e3a1e', color: '#8bc98b' }}>
            Wants: {listing.wants_in_return}
          </span>
        )}
      </div>

      {listing.description && (
        <p style={{ color: '#ccc', fontSize: '14px', lineHeight: 1.6 }}>{listing.description}</p>
      )}

      <div style={{
        background: '#1a1a1a',
        borderRadius: '12px',
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginTop: '16px'
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: '#333',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '13px'
        }}>
          👤
        </div>
        <div>
          <p style={{ fontSize: '13px', margin: 0 }}>Verified comrade</p>
          <p style={{ fontSize: '11px', color: '#999', margin: 0 }}>{getCampusLabel(listing.campus)}</p>
        </div>
      </div>

      <button style={buttonStyle} onClick={handleMessage} disabled={starting}>
        {starting ? 'Starting chat...' : '💬 Message about this listing'}
      </button>
    </div>
  );
}

export default ListingDetail;