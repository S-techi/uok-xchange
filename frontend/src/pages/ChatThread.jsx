import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
        <p style={{ color: '#999' }}>Sign in to view this conversation.</p>
        <button
          onClick={() => navigate('/signup')}
          style={{
            padding: '10px 18px',
            background: '#4a90d9',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '560px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 220px)' }}>
      <div
        onClick={() => navigate('/chat')}
        style={{ cursor: 'pointer', color: '#999', marginBottom: '12px', fontSize: '14px' }}
      >
        ← Back to Chats
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        background: '#161616',
        borderRadius: '12px',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {loading && <p style={{ color: '#999' }}>Loading messages...</p>}

        {!loading && messages.length === 0 && (
          <p style={{ color: '#999', fontSize: '13px' }}>No messages yet. Say hello!</p>
        )}

        {messages.map((msg) => {
          const isMine = msg.sender_id === user.id;
          return (
            <div
              key={msg.id}
              style={{
                alignSelf: isMine ? 'flex-end' : 'flex-start',
                maxWidth: '75%',
                background: isMine ? '#4a90d9' : '#2a2a2a',
                color: '#fff',
                padding: '8px 12px',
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
            padding: '12px 14px',
            background: '#1a1a1a',
            border: '1px solid #444',
            borderRadius: '999px',
            color: '#fff',
            fontSize: '14px',
            boxSizing: 'border-box'
          }}
        />
        <button
          type="submit"
          style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: '#4a90d9',
            border: 'none',
            color: '#fff',
            fontSize: '18px',
            cursor: 'pointer'
          }}
        >
          ➤
        </button>
      </form>
    </div>
  );
}

export default ChatThread;