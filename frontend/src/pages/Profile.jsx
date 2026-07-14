 import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { getCampusLabel } from '../utils/campus';

function Profile() {
  const { user, loading, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user?.phone_number) setPhone(user.phone_number);
  }, [user]);

  async function handleSavePhone(e) {
    e.preventDefault();
    if (!phone.trim()) {
      alert('Phone number is required.');
      return;
    }
    setSaving(true);
    setSaved(false);
    try {
      await api.patch('/auth/phone', { phone_number: phone });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      alert('Could not save phone number.');
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    margin: '6px 0 12px',
    background: '#1a1a1a',
    color: '#fff',
    border: '1px solid #444',
    borderRadius: '6px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  if (loading) return <p>Loading...</p>;
  if (!user) return <p style={{ color: '#999' }}>Sign in to view your profile.</p>;

  return (
    <div style={{ maxWidth: '420px' }}>
      <h2 style={{ marginBottom: '16px' }}>Profile</h2>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        background: '#1a1a1a',
        padding: '16px',
        borderRadius: '12px',
        marginBottom: '20px'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#4a90d9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px',
          fontWeight: 500,
          overflow: 'hidden'
        }}>
          {user.profile_photo_url ? (
            <img src={user.profile_photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            user.name?.[0]?.toUpperCase()
          )}
        </div>
        <div>
          <p style={{ fontSize: '16px', fontWeight: 500, margin: 0 }}>{user.name}</p>
          <p style={{ fontSize: '13px', color: '#999', margin: '2px 0 0' }}>{getCampusLabel(user.campus)}</p>
        </div>
      </div>

      <form onSubmit={handleSavePhone}>
        <label style={{ fontSize: '13px', color: '#aaa' }}>
          Phone number <span style={{ color: '#e57373' }}>*</span>
          <span style={{ color: '#666' }}> — used for WhatsApp/SMS contact from other comrades</span>
        </label>
        <input
          style={inputStyle}
          type="tel"
          placeholder="e.g. 0712345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '10px 18px',
            background: '#4a90d9',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        {saved && <span style={{ color: '#8bc98b', fontSize: '13px', marginLeft: '10px' }}>Saved ✓</span>}
      </form>

      <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid #2a2a2a' }}>
        <button
          onClick={handleLogout}
          style={{
            padding: '10px 18px',
            background: 'transparent',
            border: '1px solid #e57373',
            borderRadius: '6px',
            color: '#e57373',
            fontSize: '13px',
            cursor: 'pointer'
          }}
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

export default Profile;