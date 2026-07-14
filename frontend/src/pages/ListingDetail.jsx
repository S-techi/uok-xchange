 import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { getCampusLabel } from '../utils/campus';

function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [copied, setCopied] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    fetchListing();
    fetchReviews();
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

  async function fetchReviews() {
    try {
      const res = await api.get(`/ratings/listing/${id}`);
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleMessage() {
    if (!user) {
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

  async function handleDelete() {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/listings/${id}`);
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not delete this listing.');
      setDeleting(false);
    }
  }

  function copyNumber() {
    navigator.clipboard.writeText(listing.owner_phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      await api.post('/ratings', { listing_id: id, score: reviewScore, comment: reviewComment });
      setReviewComment('');
      setReviewScore(5);
      fetchReviews();
    } catch (err) {
      setReviewError(err.response?.data?.error || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  }

  const primaryButtonStyle = {
    width: '100%',
    padding: '13px',
    background: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    marginTop: '10px'
  };

  const secondaryButtonStyle = {
    ...primaryButtonStyle,
    background: 'transparent',
    border: '1px solid #444',
    color: '#ccc'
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
  const isOwner = user && user.id === listing.owner_id;
  const ownerFirstName = listing.owner_name?.split(' ')[0] || 'this comrade';

  const whatsappLink = listing.owner_phone
    ? `https://wa.me/${listing.owner_phone.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hi, I'm interested in your "${listing.title}" on UoK Xchange`
      )}`
    : null;

  const smsLink = listing.owner_phone
    ? `sms:${listing.owner_phone.replace(/\D/g, '')}?body=${encodeURIComponent(
        `Hi, I'm interested in your "${listing.title}" on UoK Xchange`
      )}`
    : null;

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
        ) : '📦'}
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
                width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer',
                border: i === activePhoto ? '2px solid #4a90d9' : '2px solid transparent',
                opacity: i === activePhoto ? 1 : 0.6
              }}
            />
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <h2 style={{ marginBottom: '6px' }}>{listing.title}</h2>
        {isOwner && (
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button onClick={() => navigate(`/post/edit/${listing.id}`)} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid #444', borderRadius: '6px', color: '#ccc', fontSize: '12px', cursor: 'pointer' }}>Edit</button>
            <button onClick={handleDelete} disabled={deleting} style={{ padding: '6px 12px', background: 'transparent', border: '1px solid #e57373', borderRadius: '6px', color: '#e57373', fontSize: '12px', cursor: 'pointer' }}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

       <div style={{ marginBottom: '12px' }}>
        <span style={tagStyle}>📍 {getCampusLabel(listing.campus)}</span>
        {listing.listing_type === 'sale' ? (
          <span style={{ ...tagStyle, background: '#2a2410', color: '#f5c518', fontWeight: 600 }}>
            💰 KES {Number(listing.price).toLocaleString()}
          </span>
        ) : (
          listing.wants_in_return && (
            <span style={{ ...tagStyle, background: '#1e3a1e', color: '#8bc98b' }}>🔄 Wants: {listing.wants_in_return}</span>
          )
        )}
      </div>

      {listing.description && <p style={{ color: '#ccc', fontSize: '14px', lineHeight: 1.6 }}>{listing.description}</p>}

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '18px', marginBottom: '4px' }}>
        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#4a90d9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 500, flexShrink: 0 }}>
          {listing.owner_name?.[0]?.toUpperCase() || '?'}
        </div>
        <p style={{ fontSize: '13px', color: '#999', margin: 0 }}>
          Posted by <span style={{ color: '#fff' }}>{listing.owner_name || 'a verified comrade'}</span>
        </p>
      </div>

      {!isOwner && (
        <>
          <button style={primaryButtonStyle} onClick={handleMessage} disabled={starting}>
            {starting ? 'Starting chat...' : `💬 Message about this item`}
          </button>

          <button style={secondaryButtonStyle} onClick={() => setShowContact((v) => !v)}>
            📞 Contact {ownerFirstName} directly
          </button>

          {showContact && (
            <div style={{ background: '#1a1a1a', borderRadius: '8px', padding: '10px', marginTop: '8px' }}>
              {listing.owner_phone ? (
                <>
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', borderRadius: '6px', color: '#fff', fontSize: '13px' }}>
                      <span style={{ color: '#25D366' }}>●</span> WhatsApp {ownerFirstName}
                    </div>
                  </a>
                  <a href={smsLink} style={{ textDecoration: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', borderRadius: '6px', color: '#fff', fontSize: '13px' }}>
                      💬 Send a text message
                    </div>
                  </a>
                  <div
                    onClick={copyNumber}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' }}
                  >
                    <span>📋 {listing.owner_phone}</span>
                    <span style={{ color: copied ? '#8bc98b' : '#4a90d9' }}>{copied ? 'Copied!' : 'Copy'}</span>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: '13px', color: '#999', margin: '4px 0' }}>
                  {ownerFirstName} hasn't added a phone number yet.
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* Reviews */}
      <div style={{ marginTop: '28px', borderTop: '1px solid #2a2a2a', paddingTop: '18px' }}>
        <h3 style={{ fontSize: '15px', marginBottom: '12px' }}>Reviews ({reviews.length})</h3>

        {reviews.length === 0 && <p style={{ color: '#999', fontSize: '13px' }}>No reviews yet.</p>}

        {reviews.map((r) => (
          <div key={r.id} style={{ background: '#1a1a1a', borderRadius: '8px', padding: '10px 12px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 500 }}>{r.rater_name}</span>
              <span style={{ fontSize: '12px', color: '#f5c518' }}>{'★'.repeat(r.score)}{'☆'.repeat(5 - r.score)}</span>
            </div>
            {r.comment && <p style={{ fontSize: '13px', color: '#ccc', margin: '4px 0 0' }}>{r.comment}</p>}
          </div>
        ))}

        {!isOwner && user && (
          <form onSubmit={handleSubmitReview} style={{ marginTop: '12px' }}>
            <label style={{ fontSize: '13px', color: '#aaa' }}>Leave a review</label>
            <div style={{ display: 'flex', gap: '4px', margin: '6px 0 10px' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  onClick={() => setReviewScore(n)}
                  style={{ cursor: 'pointer', fontSize: '22px', color: n <= reviewScore ? '#f5c518' : '#444' }}
                >
                  ★
                </span>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How was your experience? (optional)"
              style={{
                width: '100%', minHeight: '60px', padding: '10px', background: '#1a1a1a',
                border: '1px solid #444', borderRadius: '6px', color: '#fff', fontSize: '13px',
                boxSizing: 'border-box', fontFamily: 'inherit', marginBottom: '8px', resize: 'vertical'
              }}
            />
            {reviewError && <p style={{ color: '#e57373', fontSize: '12px' }}>{reviewError}</p>}
            <button
              type="submit"
              disabled={submittingReview}
              style={{ padding: '9px 16px', background: '#4a90d9', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '13px', cursor: 'pointer' }}
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {!user && <p style={{ color: '#999', fontSize: '13px' }}>Sign in to leave a review.</p>}
      </div>
    </div>
  );
}

export default ListingDetail;