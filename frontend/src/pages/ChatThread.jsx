 import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import api from '../api/api';
import { getSocket } from '../api/socket';
import { useAuth } from '../context/AuthContext';

function ChatThread() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    fetchMessages();

    const socket = getSocket();
    socketRef.current = socket;
    socket.emit('join_conversation', id);

    socket.on('receive_message', (msg) => {
      if (msg.conversation_id === id) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socket.off('receive_message');
    };
  }, [id, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function fetchMessages() {
    setLoading(true);
    try {
      const res = await api.get(`/chat/conversations/${id}/messages`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;

    socketRef.current.emit('send_message', { conversation_id: id, text: text.trim() });
    setText('');
  }

  if (!user) {
    return (
      <div>
        <p style={{ color: 'var(--text-muted)' }}>Sign in to view this conversation.</p>
        <button
          onClick={() => navigate('/signup')}
          className="gradient-bg"
          style={{ padding: '10px 18px', border: 'none', borderRadius: '10px', color: '#fff', fontWeight: 600, cursor: 'pointer' }}
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '560px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 260px)' }}>
      <div
        onClick={() => navigate('/chat')}
        style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--text-muted)', marginBottom: '12px', fontSize: '14px' }}
      >
        <ArrowLeft size={16} /> Back to Chats
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {loading && <p style={{ color: 'var(--text-muted)' }}>Loading messages...</p>}

        {!loading && messages.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No messages yet. Say hello!</p>
        )}

        {messages.map((msg) => {
          const isMine = msg.sender_id === user.id;
          return (
            <div
              key={msg.id}
              className={isMine ? 'gradient-bg' : ''}
              style={{
                alignSelf: isMine ? 'flex-end' : 'flex-start',
                maxWidth: '75%',
                background: isMine ? undefined : 'var(--surface-2)',
                color: isMine ? '#fff' : 'var(--text)',
                padding: '9px 13px',
                borderRadius: isMine ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                fontSize: '14px'
              }}
            >
              {msg.text}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '12px 16px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '999px',
            color: 'var(--text)',
            fontSize: '14px',
            boxSizing: 'border-box'
          }}
        />
        <button
          type="submit"
          className="gradient-bg"
          style={{
            width: '46px', height: '46px', borderRadius: '50%',
            border: 'none', color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export default ChatThread;