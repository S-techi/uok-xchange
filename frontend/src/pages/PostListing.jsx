 import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { getCampusLabel } from '../utils/campus';

const categories = [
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

const MAX_PHOTOS = 5;

function PostListing() {
  const navigate = useNavigate();
  const { user, loading: userLoading } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    wants_in_return: ''
  });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handlePhotoSelect(e) {
    const files = Array.from(e.target.files);
    const remainingSlots = MAX_PHOTOS - photos.length;
    const filesToAdd = files.slice(0, remainingSlots);

    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setPhotos((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.title || !form.category || !form.wants_in_return) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/listings', { ...form, photos });
      setSuccess(true);
      setTimeout(() => navigate(`/listing/${res.data.id}`), 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong posting your listing.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    margin: '6px 0 16px',
    background: '#1a1a1a',
    color: '#fff',
    border: '1px solid #444',
    borderRadius: '6px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  const labelStyle = { fontSize: '13px', color: '#aaa' };

  const requiredMark = <span style={{ color: '#e57373' }}> *</span>;

  const buttonStyle = {
    width: '100%',
    padding: '13px',
    background: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer'
  };

  if (userLoading) return <p>Loading...</p>;

  if (!user) {
    return (
      <div>
        <h2>Post a Listing</h2>
        <p style={{ color: '#999' }}>You need to be signed in to post a listing.</p>
        <button style={buttonStyle} onClick={() => navigate('/signup')}>
          Sign In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '480px' }}>
      <h2 style={{ marginBottom: '4px' }}>Post a Listing</h2>
      <p style={{ color: '#999', fontSize: '13px', marginTop: 0, marginBottom: '20px' }}>
        Offer an item or service to swap with other comrades
      </p>

      {success ? (
        <div style={{ background: '#1e3a1e', color: '#8bc98b', padding: '16px', borderRadius: '8px', fontSize: '14px' }}>
          ✅ Listing posted! Redirecting...
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Photos {requiredMark === '' ? null : <span style={{ color: '#666' }}>(optional, up to {MAX_PHOTOS})</span>}</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', margin: '8px 0 16px' }}>
            {photos.map((src, i) => (
              <div key={i} style={{ position: 'relative', width: '80px', height: '80px' }}>
                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: '#e57373',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    cursor: 'pointer',
                    lineHeight: 1
                  }}
                >
                  ✕
                </button>
                {i === 0 && (
                  <span style={{
                    position: 'absolute',
                    bottom: '2px',
                    left: '2px',
                    fontSize: '9px',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#fff',
                    padding: '1px 5px',
                    borderRadius: '4px'
                  }}>
                    Cover
                  </span>
                )}
              </div>
            ))}

            {photos.length < MAX_PHOTOS && (
              <label style={{
                width: '80px',
                height: '80px',
                border: '1px dashed #555',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#999',
                fontSize: '11px',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '22px', marginBottom: '2px' }}>+</span>
                Add photo
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoSelect}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>

          <label style={labelStyle}>Title <span style={{ color: '#e57373' }}>*</span></label>
          <input
            style={inputStyle}
            type="text"
            name="title"
            placeholder="e.g. Statistics textbook"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label style={labelStyle}>Description <span style={{ color: '#666' }}>(optional)</span></label>
          <textarea
            style={{ ...inputStyle, minHeight: '90px', resize: 'vertical', fontFamily: 'inherit' }}
            name="description"
            placeholder="Condition, details, anything a comrade should know..."
            value={form.description}
            onChange={handleChange}
          />

          <label style={labelStyle}>Category <span style={{ color: '#e57373' }}>*</span></label>
          <select style={inputStyle} name="category" value={form.category} onChange={handleChange} required>
            <option value="" disabled>Select a category</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          <label style={labelStyle}>What do you want in return? <span style={{ color: '#e57373' }}>*</span></label>
          <input
            style={inputStyle}
            type="text"
            name="wants_in_return"
            placeholder="e.g. Airtime, a lab coat, tutoring..."
            value={form.wants_in_return}
            onChange={handleChange}
            required
          />

          <label style={labelStyle}>Campus <span style={{ color: '#e57373' }}>*</span></label>
          <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', gap: '8px', color: '#999', background: '#141414' }}>
            🔒 {getCampusLabel(user.campus)}
          </div>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '-10px', marginBottom: '16px' }}>
            Locked to your verified campus
          </p>

          {error && <p style={{ color: '#e57373', fontSize: '13px' }}>{error}</p>}

          <button style={buttonStyle} type="submit" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Listing'}
          </button>
        </form>
      )}
    </div>
  );
}

export default PostListing;