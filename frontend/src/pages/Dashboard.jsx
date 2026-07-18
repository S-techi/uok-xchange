import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Package, Users, Flag, Trash2, Check } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user, loading: userLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingOn, setActingOn] = useState(null);

  useEffect(() => {
    if (user && (user.role === 'campus_lead' || user.role === 'admin')) {
      fetchData();
    }
  }, [user]);

  async function fetchData() {
    setLoading(true);
    setError('');
    try {
      const [statsRes, reportsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/reports')
      ]);
      setStats(statsRes.data);
      setReports(reportsRes.data);
    } catch (err) {
      setError('Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDismiss(reportId) {
    setActingOn(reportId);
    try {
      await api.patch(`/dashboard/reports/${reportId}/resolve`);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
    } catch (err) {
      alert('Could not dismiss this report.');
    } finally {
      setActingOn(null);
    }
  }

  async function handleRemoveListing(reportId, listingId) {
    if (!window.confirm('Remove this listing permanently? This cannot be undone.')) return;
    setActingOn(reportId);
    try {
      await api.delete(`/dashboard/listings/${listingId}`);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
    } catch (err) {
      alert('Could not remove this listing.');
    } finally {
      setActingOn(null);
    }
  }

  const statCardStyle = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '14px',
    padding: '16px',
    flex: 1,
    minWidth: '130px'
  };

  if (userLoading) return <p>Loading...</p>;

  if (!user || (user.role !== 'campus_lead' && user.role !== 'admin')) {
    return (
      <div>
        <h2>Campus Dashboard</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          This area is only available to campus leads and admins.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '760px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
        <ShieldCheck size={22} color="var(--accent-end)" />
        <h2 style={{ margin: 0 }}>Campus Dashboard</h2>
      </div>
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: 0, marginBottom: '24px' }}>
        Scope: <span style={{ color: 'var(--text)' }}>{stats?.scope || '...'}</span>
      </p>

      {loading && <p>Loading dashboard...</p>}
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      {stats && (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
          <div style={statCardStyle}>
            <Package size={18} color="var(--swap)" style={{ marginBottom: '8px' }} />
            <p style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>{stats.active_listings}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', margin: '2px 0 0' }}>Active Listings</p>
          </div>
          <div style={statCardStyle}>
            <Users size={18} color="var(--accent-end)" style={{ marginBottom: '8px' }} />
            <p style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>{stats.verified_users}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', margin: '2px 0 0' }}>Verified Comrades</p>
          </div>
          <div style={{ ...statCardStyle, borderColor: stats.open_reports > 0 ? 'var(--danger)' : 'var(--border)' }}>
            <Flag size={18} color="var(--danger)" style={{ marginBottom: '8px' }} />
            <p style={{ fontSize: '22px', fontWeight: 700, margin: 0, color: stats.open_reports > 0 ? 'var(--danger)' : 'var(--text)' }}>
              {stats.open_reports}
            </p>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', margin: '2px 0 0' }}>Open Reports</p>
          </div>
        </div>
      )}

      <h3 style={{ fontSize: '15px', marginBottom: '12px' }}>Reported Listings</h3>

      {!loading && reports.length === 0 && (
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No open reports right now — all clear.</p>
      )}

      {reports.map((r) => (
        <div key={r.id} style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '14px',
          marginBottom: '10px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
            <div>
              <p style={{ fontSize: '14px', fontWeight: 600, margin: '0 0 4px' }}>{r.listing_title}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 6px' }}>
                Reported by {r.reporter_name}
              </p>
              {r.reason && (
                <p style={{ fontSize: '13px', color: '#ccc', margin: 0 }}>"{r.reason}"</p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <button
              onClick={() => navigate(`/listing/${r.listing_id}`)}
              style={{
                padding: '7px 14px', background: 'transparent', border: '1px solid var(--border)',
                borderRadius: '8px', color: 'var(--text)', fontSize: '12px', cursor: 'pointer'
              }}
            >
              View listing
            </button>
            <button
              onClick={() => handleDismiss(r.id)}
              disabled={actingOn === r.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '7px 14px', background: 'transparent', border: '1px solid var(--swap)',
                borderRadius: '8px', color: 'var(--swap)', fontSize: '12px', cursor: 'pointer'
              }}
            >
              <Check size={13} /> Dismiss
            </button>
            <button
              onClick={() => handleRemoveListing(r.id, r.listing_id)}
              disabled={actingOn === r.id}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '7px 14px', background: 'transparent', border: '1px solid var(--danger)',
                borderRadius: '8px', color: 'var(--danger)', fontSize: '12px', cursor: 'pointer'
              }}
            >
              <Trash2 size={13} /> Remove listing
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;