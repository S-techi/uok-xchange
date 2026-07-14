 import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
    background: '#1a1a1a',
    borderRadius: '10px',
    marginBottom: '8px',
    textDecoration: 'none',
    color: '#fff'
  };

  if (userLoading) return <p>Loading...</p>;

  if (!user) {
    return (
      <div>
        <h2>Chats</h2>
        <p style={{ color: '#999' }}>Sign in to see your conversations.</p>
        <button
          onClick={() => navigate('/signup')}
          style={{
            padding: '12px 20px',
            background: '#4a90d9',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            cursor: 'pointer'
          }}
        >
          Sign In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px' }}>
      <h2 style={{ marginBottom: '4px' }}>Chats</h2>
      <p style={{ color: '#999', fontSize: '13px', marginTop: 0, marginBottom: '20px' }}>
        Your conversations with other comrades
      </p>

      {loading && <p>Loading conversations...</p>}
      {error && <p style={{ color: '#e57373' }}>{error}</p>}

      {!loading && !error && conversations.length === 0 && (
        <p style={{ color: '#999' }}>No conversations yet. Message someone from a listing to get started.</p>
      )}

      {conversations.map((conv) => (
        <Link to={`/chat/${conv.id}`} key={conv.id} style={rowStyle}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: '#333',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            flexShrink: 0
          }}>
            👤
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '14px', fontWeight: 500, margin: '0 0 3px' }}>
              {conv.listing_title || 'Conversation'}
            </p>
            <p style={{
              fontSize: '12px',
              color: '#999',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              Tap to view messages
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default Chat;