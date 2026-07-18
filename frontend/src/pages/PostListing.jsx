 import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Plus, X, Camera, Repeat, Coins, Check } from 'lucide-react';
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
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { user, loading: userLoading } = useAuth();

  const [typeChosen, setTypeChosen] = useState(isEditMode ? true : false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    wants_in_return: '',
    listing_type: '',
    price: ''
  });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(isEditMode);

  useEffect(() => {
    if (isEditMode) fetchExistingListing();
  }, [id]);

  async function fetchExistingListing() {
    try {
      const res = await api.get(`/listings/${id}`);
      setForm({
        title: res.data.title,
        description: res.data.description || '',
        category: res.data.category,
        wants_in_return: res.data.wants_in_return || '',
        listing_type: res.data.listing_type || 'barter',
        price: res.data.price || ''
      });
      setPhotos(res.data.photos || []);
    } catch (err) {
      setError('Could not load this listing for editing.');
    } finally {
      setLoadingExisting(false);
    }
  }

  function chooseType(type) {
    setForm({ ...form, listing_type: type });
    setTypeChosen(true);
  }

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

    if (!form.title || !form.category) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.listing_type === 'barter' && !form.wants_in_return) {
      setError('Please state what you want in return.');
      return;
    }
    if (form.listing_type === 'sale' && !form.price) {
      setError('Please state a price.');
      return;
    }

    setSubmitting(true);
    try {
      let res;
      if (isEditMode) {
        res = await api.patch(`/listings/${id}`, { ...form, photos });
      } else {
        res = await api.post('/listings', { ...form, photos });
      }
      setSuccess(true);
      setTimeout(() => navigate(`/listing/${res.data.id}`), 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong saving your listing.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    margin: '6px 0 16px',
    background: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  const labelStyle = { fontSize: '13px', color: 'var(--text-muted)' };

  const buttonStyle = {
    width: '100%',
    padding: '13px',
    border: 'none',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  };

  const toggleButtonStyle = (active) => ({
    flex: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
    padding: '11px',
    borderRadius: '10px',
    border: active ? 'none' : '1px solid var(--border)',
    background: active ? 'linear-gradient(90deg, var(--accent-start), var(--accent-end))' : 'transparent',
    color: active ? '#fff' : 'var(--text-muted)',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  });

  if (userLoading || loadingExisting) return <p>Loading...</p>;

  if (!user) {
    return (
      <div>
        <h2>Post a Listing</h2>
        <p style={{ color: 'var(--text-muted)' }}>You need to be signed in to post a listing.</p>
        <button className="gradient-bg" style={buttonStyle} onClick={() => navigate('/signup')}>
          Sign In / Sign Up
        </button>
      </div>
    );
  }

  if (!typeChosen) {
    return (
      <div style={{ maxWidth: '480px' }}>
        <h2 style={{ marginBottom: '4px' }}>Post a Listing</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: 0, marginBottom: '24px' }}>
          What would you like to do?
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            onClick={() => chooseType('barter')}
            style={{ background: 'var(--swap-tint)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px', cursor: 'pointer', textAlign: 'center' }}
          >
            <Repeat size={30} color="var(--swap)" style={{ marginBottom: '8px' }} />
            <p style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 4px' }}>Swap an item</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              Trade something you have for something you want
            </p>
          </div>

          <div
            onClick={() => chooseType('sale')}
            style={{ background: 'var(--cash-tint)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px', cursor: 'pointer', textAlign: 'center' }}
          >
            <Coins size={30} color="var(--cash)" style={{ marginBottom: '8px' }} />
            <p style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 4px' }}>Sell for cash</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              List an item with a price, no swap needed
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '480px' }}>
      <div
        onClick={() => (isEditMode ? navigate(-1) : setTypeChosen(false))}
        style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--text-muted)', marginBottom: '12px', fontSize: '14px' }}
      >
        <ArrowLeft size={16} /> {isEditMode ? 'Back' : 'Change type'}
      </div>

      <h2 style={{ marginBottom: '4px' }}>
        {isEditMode ? 'Edit Listing' : form.listing_type === 'sale' ? 'Sell for Cash' : 'Swap an Item'}
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: 0, marginBottom: '20px' }}>
        {isEditMode
          ? 'Update the details of your listing'
          : form.listing_type === 'sale'
          ? 'Set a price for your item'
          : 'Offer an item or service in exchange'}
      </p>

      {success ? (
        <div style={{ background: 'var(--swap-tint)', color: 'var(--swap)', padding: '16px', borderRadius: '10px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Check size={18} /> {isEditMode ? 'Listing updated!' : 'Listing posted!'} Redirecting...
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Photos <span style={{ color: '#666' }}>(optional, up to {MAX_PHOTOS})</span></label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', margin: '8px 0 16px' }}>
            {photos.map((src, i) => (
              <div key={i} style={{ position: 'relative', width: '80px', height: '80px' }}>
                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px' }} />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  style={{
                    position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px',
                    borderRadius: '50%', background: 'var(--danger)', color: '#fff', border: 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                  }}
                >
                  <X size={12} />
                </button>
                {i === 0 && (
                  <span style={{
                    position: 'absolute', bottom: '2px', left: '2px', fontSize: '9px',
                    background: 'rgba(0,0,0,0.7)', color: '#fff', padding: '1px 5px', borderRadius: '4px'
                  }}>
                    Cover
                  </span>
                )}
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label style={{
                width: '80px', height: '80px', border: '1px dashed var(--border)', borderRadius: '10px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--text-muted)', fontSize: '10px', textAlign: 'center', gap: '4px'
              }}>
                <Camera size={20} />
                Add photo
                <input type="file" accept="image/*" multiple onChange={handlePhotoSelect} style={{ display: 'none' }} />
              </label>
            )}
          </div>

          <label style={labelStyle}>Title <span style={{ color: 'var(--danger)' }}>*</span></label>
          <input style={inputStyle} type="text" name="title" placeholder="e.g. Statistics textbook" value={form.title} onChange={handleChange} required />

          <label style={labelStyle}>Description <span style={{ color: '#666' }}>(optional)</span></label>
          <textarea
            style={{ ...inputStyle, minHeight: '90px', resize: 'vertical', fontFamily: 'inherit' }}
            name="description"
            placeholder="Condition, details, anything a comrade should know..."
            value={form.description}
            onChange={handleChange}
          />

          <label style={labelStyle}>Category <span style={{ color: 'var(--danger)' }}>*</span></label>
          <select style={inputStyle} name="category" value={form.category} onChange={handleChange} required>
            <option value="" disabled>Select a category</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>

          {form.listing_type === 'barter' ? (
            <>
              <label style={labelStyle}>What do you want in return? <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                style={inputStyle}
                type="text"
                name="wants_in_return"
                placeholder="e.g. Airtime, a lab coat, tutoring..."
                value={form.wants_in_return}
                onChange={handleChange}
                required
              />
            </>
          ) : (
            <>
              <label style={labelStyle}>Price (KES) <span style={{ color: 'var(--danger)' }}>*</span></label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                name="price"
                placeholder="e.g. 500"
                value={form.price}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label style={labelStyle}>Campus <span style={{ color: 'var(--danger)' }}>*</span></label>
          <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
            <Lock size={14} /> {getCampusLabel(user.campus)}
          </div>
          <p style={{ fontSize: '12px', color: '#666', marginTop: '-10px', marginBottom: '16px' }}>
            Locked to your verified campus
          </p>

          {error && <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>}

          <button className="gradient-bg" style={buttonStyle} type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEditMode ? 'Save Changes' : 'Post Listing'}
          </button>
        </form>
      )}
    </div>
  );
}

export default PostListing;