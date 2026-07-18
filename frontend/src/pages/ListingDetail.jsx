 import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, User, Pencil, Trash2, MessageCircle, Phone,
  Copy, Check, Star, X, Package, Repeat, Coins, Flag
} from 'lucide-react';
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

  async function handleReport() {
    const reason = window.prompt('Why are you reporting this listing? (optional)');
    if (reason === null) return; // cancelled
    try {
      await api.post('/reports', { listing_id: id, reason });
      alert('Thanks — this listing has been reported to your campus lead.');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not submit report.');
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
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '13px',
    border: 'none',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '10px'
  };

  const secondaryButtonStyle = {
    ...primaryButtonStyle,
    background: 'transparent',
    border: '1px solid var(--border)',
    color: 'var(--text)'
  };

  const tagStyle = {
    display: 'inline-flex', alignItems: 'center', gap: '4px',
    fontSize: '11px',
    padding: '4px 10px',
    borderRadius: '999px',
    background: 'var(--surface)',
    color: 'var(--text-muted)',
    marginRight: '8px'
  };

  const iconRowItemStyle = {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '11px 12px',
    borderRadius: '10px',
    color: 'var(--text)',
    fontSize: '13px',
    cursor: 'pointer'
  };

  if (loading) return <p>Loading listing...</p>;
  if (error) return <p style={{ color: 'var(--danger)' }}>{error}</p>;
  if (!listing) return null;

  const photos = listing.photos || [];
  const isOwner = user && user.id === listing.owner_id;
  const isSale = listing.listing_type === 'sale';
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
    <div style={{ maxWidth: '540px' }}>
      <div
        onClick={() => navigate(-1)}
        style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--text-muted)', marginBottom: '14px', fontSize: '14px' }}
      >
        <ArrowLeft size={16} /> Back
      </div>

      <div style={{
        height: '260px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: photos.length > 1 ? '8px' : '16px',
        overflow: 'hidden'
      }}>
        {photos.length > 0 ? (
          <img src={photos[activePhoto]} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <Package size={48} color="var(--text-muted)" strokeWidth={1.4} />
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
                width: '56px', height: '56px', objectFit: 'cover', borderRadius: '10px', cursor: 'pointer',
                border: i === activePhoto ? '2px solid var(--accent-end)' : '2px solid transparent',
                opacity: i === activePhoto ? 1 : 0.6
              }}
            />
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
        <h2 style={{ marginBottom: '6px', fontSize: '22px' }}>{listing.title}</h2>
        {isOwner ? (
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button
              onClick={() => navigate(`/post/edit/${listing.id}`)}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer' }}
            >
              <Pencil size={13} /> Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 12px', background: 'transparent', border: '1px solid var(--danger)', borderRadius: '8px', color: 'var(--danger)', fontSize: '12px', cursor: 'pointer' }}
            >
              <Trash2 size={13} /> {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        ) : (
          user && (
            <button
              onClick={handleReport}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '7px 12px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer', flexShrink: 0 }}
            >
              <Flag size={13} /> Report
            </button>
          )
        )}
      </div>

      <div style={{ marginBottom: '12px' }}>
        <span style={tagStyle}><MapPin size={12} /> {getCampusLabel(listing.campus)}</span>
        {isSale ? (
          <span style={{ ...tagStyle, background: 'var(--cash-tint)', color: 'var(--cash)', fontWeight: 700 }}>
            <Coins size={12} /> KES {Number(listing.price).toLocaleString()}
          </span>
        ) : (
          listing.wants_in_return && (
            <span style={{ ...tagStyle, background: 'var(--swap-tint)', color: 'var(--swap)' }}>
              <Repeat size={12} /> Wants: {listing.wants_in_return}
            </span>
          )
        )}
      </div>

      {listing.description && <p style={{ color: '#ccc', fontSize: '14px', lineHeight: 1.6 }}>{listing.description}</p>}

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '18px', marginBottom: '4px' }}>
        <div className="gradient-bg" style={{ width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 600, flexShrink: 0 }}>
          {listing.owner_name?.[0]?.toUpperCase() || <User size={14} />}
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
          Posted by <span style={{ color: 'var(--text)' }}>{listing.owner_name || 'a verified comrade'}</span>
        </p>
      </div>

      {!isOwner && (
        <>
          <button className="gradient-bg" style={primaryButtonStyle} onClick={handleMessage} disabled={starting}>
            <MessageCircle size={16} /> {starting ? 'Starting chat...' : 'Message about this item'}
          </button>

          <button style={secondaryButtonStyle} onClick={() => setShowContact((v) => !v)}>
            <Phone size={16} /> Contact {ownerFirstName} directly
          </button>

          {showContact && (
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '6px', marginTop: '8px' }}>
              {listing.owner_phone ? (
                <>
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                    <div style={iconRowItemStyle}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#25D366' }} /> WhatsApp {ownerFirstName}
                    </div>
                  </a>
                  <a href={smsLink} style={{ textDecoration: 'none' }}>
                    <div style={iconRowItemStyle}>
                      <MessageCircle size={15} color="var(--text-muted)" /> Send a text message
                    </div>
                  </a>
                  <div onClick={copyNumber} style={{ ...iconRowItemStyle, justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Copy size={15} color="var(--text-muted)" /> {listing.owner_phone}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: copied ? 'var(--swap)' : 'var(--accent-end)' }}>
                      {copied ? <Check size={13} /> : null} {copied ? 'Copied' : 'Copy'}
                    </span>
                  </div>
                </>
              ) : (
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 8px' }}>
                  {ownerFirstName} hasn't added a phone number yet.
                </p>
              )}
            </div>
          )}
        </>
      )}

      <div style={{ marginTop: '28px', borderTop: '1px solid var(--border)', paddingTop: '18px' }}>
        <h3 style={{ fontSize: '15px', marginBottom: '12px' }}>Reviews ({reviews.length})</h3>

        {reviews.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No reviews yet.</p>}

        {reviews.map((r) => (
          <div key={r.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', padding: '10px 12px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px', fontWeight: 600 }}>{r.rater_name}</span>
              <span style={{ display: 'flex', gap: '1px' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={13} fill={n <= r.score ? '#f0b429' : 'none'} color="#f0b429" />
                ))}
              </span>
            </div>
            {r.comment && <p style={{ fontSize: '13px', color: '#ccc', margin: '4px 0 0' }}>{r.comment}</p>}
          </div>
        ))}

        {!isOwner && user && (
          <form onSubmit={handleSubmitReview} style={{ marginTop: '12px' }}>
            <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Leave a review</label>
            <div style={{ display: 'flex', gap: '4px', margin: '8px 0 10px' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={22}
                  onClick={() => setReviewScore(n)}
                  fill={n <= reviewScore ? '#f0b429' : 'none'}
                  color="#f0b429"
                  style={{ cursor: 'pointer' }}
                />
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How was your experience? (optional)"
              style={{
                width: '100%', minHeight: '60px', padding: '10px', background: 'var(--surface)',
                border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text)', fontSize: '13px',
                boxSizing: 'border-box', fontFamily: 'inherit', marginBottom: '8px', resize: 'vertical'
              }}
            />
            {reviewError && <p style={{ color: 'var(--danger)', fontSize: '12px' }}>{reviewError}</p>}
            <button
              type="submit"
              disabled={submittingReview}
              className="gradient-bg"
              style={{ padding: '10px 18px', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {!user && <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Sign in to leave a review.</p>}
      </div>
    </div>
  );
}

export default ListingDetail;