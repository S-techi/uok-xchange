 import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, User } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function Chat() {
  const { user, loading: userLoading } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) fetchConversations();
  }, [user]);

  async function fetchConversations() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data);
    } catch (err) {
      setError('Could not load your conversations.');
    } finally {
      setLoading(false);
    }
  }

  const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '12px',
    marginBottom: '8px',
    textDecoration: 'none',
    color: 'var(--text)'
  };

  if (userLoading) return <p>Loading...</p>;

  if (!user) {
    return (
      <div>
        <h2>Chats</h2>
        <p style={{ color: 'var(--text-muted)' }}>Sign in to see your conversations.</p>
        <button
          onClick={() => navigate('/signup')}
          className="gradient-bg"
          style={{ padding: '12px 20px', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
        >
          Sign In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px' }}>
      <h2 style={{ marginBottom: '4px' }}>Chats</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: 0, marginBottom: '20px' }}>
        Your conversations with other comrades
      </p>

      {loading && <p>Loading conversations...</p>}
      {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}

      {!loading && !error && conversations.length === 0 && (
        <p style={{ color: 'var(--text-muted)' }}>No conversations yet. Message someone from a listing to get started.</p>
      )}

      {conversations.map((conv) => (
        <Link to={`/chat/${conv.id}`} key={conv.id} style={rowStyle}>
          <div className="gradient-bg" style={{
            width: '42px', height: '42px', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <User size={18} color="#fff" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '14px', fontWeight: 600, margin: '0 0 3px' }}>
              {conv.listing_title || 'Conversation'}
            </p>
            <p style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              fontSize: '12px', color: 'var(--text-muted)', margin: 0
            }}>
              <MessageCircle size={12} /> Tap to view messages
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default Chat;