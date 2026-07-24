 import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, Phone, ShieldCheck, Camera } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { getCampusLabel } from '../utils/campus';

function Profile() {
  const { user, loading, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef(null);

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

  function handlePhotoSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      setUploadingPhoto(true);
      try {
        await api.patch('/auth/profile-photo', { profile_photo_url: reader.result });
        await refreshUser();
      } catch (err) {
        alert('Could not upload photo.');
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  function handleLogout() {
    logout();
    navigate('/');
  }

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    margin: '6px 0 12px',
    background: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  if (loading) return <p>Loading...</p>;
  if (!user) return <p style={{ color: 'var(--text-muted)' }}>Sign in to view your profile.</p>;

  const isLead = user.role === 'campus_lead' || user.role === 'admin';

  return (
    <div style={{ maxWidth: '420px' }}>
      <h2 style={{ marginBottom: '16px' }}>Profile</h2>

      <div style={{
        display: 'flex', alignItems: 'center', gap: '14px',
        background: 'var(--surface)', border: '1px solid var(--border)',
        padding: '16px', borderRadius: '14px', marginBottom: '20px'
      }}>
        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            position: 'relative',
            width: '64px', height: '64px',
            borderRadius: '50%',
            cursor: 'pointer',
            flexShrink: 0
          }}
        >
          <div className="gradient-bg" style={{
            width: '64px', height: '64px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', fontWeight: 700, overflow: 'hidden', color: '#fff'
          }}>
            {user.profile_photo_url ? (
              <img src={user.profile_photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user.name?.[0]?.toUpperCase()
            )}
          </div>
          <div style={{
            position: 'absolute', bottom: '-2px', right: '-2px',
            width: '24px', height: '24px', borderRadius: '50%',
            background: 'var(--highlight)', border: '2px solid var(--surface)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Camera size={12} color="#fff" />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            style={{ display: 'none' }}
          />
        </div>
        <div>
          <p style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>{user.name}</p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '2px 0 0' }}>{getCampusLabel(user.campus)}</p>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {uploadingPhoto ? 'Uploading...' : 'Tap photo to change'}
          </p>
        </div>
      </div>

      {isLead && (
        <Link to="/dashboard" style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            background: 'var(--swap-tint)', border: '1px solid var(--swap)',
            borderRadius: '12px', padding: '14px', marginBottom: '20px', cursor: 'pointer'
          }}>
            <ShieldCheck size={20} color="var(--swap)" />
            <div>
              <p style={{ fontSize: '14px', fontWeight: 600, margin: 0, color: 'var(--text)' }}>Campus Dashboard</p>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0' }}>
                {user.role === 'admin' ? 'Admin access' : 'Campus lead access'}
              </p>
            </div>
          </div>
        </Link>
      )}

      <form onSubmit={handleSavePhone}>
        <label style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Phone size={13} /> Phone number <span style={{ color: 'var(--danger)' }}>*</span>
        </label>
        <p style={{ fontSize: '11px', color: '#999', margin: '2px 0 0' }}>Used for WhatsApp/SMS contact from other comrades</p>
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
          className="gradient-bg"
          style={{ padding: '10px 18px', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        {saved && <span style={{ color: 'var(--swap)', fontSize: '13px', marginLeft: '10px' }}>Saved ✓</span>}
      </form>

      <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '10px 18px', background: 'transparent', border: '1px solid var(--danger)',
            borderRadius: '10px', color: 'var(--danger)', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
          }}
        >
          <LogOut size={15} /> Log Out
        </button>
      </div>
    </div>
  );
}

export default Profile;