 import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function SignUp() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState('details');
  const [form, setForm] = useState({
    name: '',
    university_email: '',
    reg_number: '',
    campus: 'main',
    phone_number: ''
  });
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/signup', form);
      alert(`Dev mode: your verification code is ${res.data.dev_code}`);
      setStep('code');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/verify', {
        university_email: form.university_email,
        code
      });
      localStorage.setItem('token', res.data.token);
      await refreshUser();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Incorrect code. Try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '10px',
    margin: '6px 0 14px',
    background: '#2a2a2a',
    color: '#fff',
    border: '1px solid #444',
    borderRadius: '6px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  const labelStyle = { fontSize: '13px', color: '#aaa' };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    background: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    cursor: 'pointer'
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0d0d',
      color: '#fff',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      paddingTop: '40px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '360px',
        background: '#121212',
        borderRadius: '16px',
        padding: '28px 24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
      }}>
        <h2 style={{ marginTop: 0, marginBottom: '4px' }}>UoK Xchange</h2>
        <p style={{ color: '#999', fontSize: '13px', marginTop: 0, marginBottom: '20px' }}>
          Swap items and skills with verified comrades
        </p>

        {step === 'details' && (
          <form onSubmit={handleSignup}>
            <h3 style={{ fontSize: '16px' }}>Create your account</h3>

            <label style={labelStyle}>Full name</label>
            <input style={inputStyle} type="text" name="name" value={form.name} onChange={handleChange} required />

            <label style={labelStyle}>University email</label>
            <input
              style={inputStyle}
              type="email"
              name="university_email"
              placeholder="you@students.kabianga.ac.ke"
              value={form.university_email}
              onChange={handleChange}
              required
            />

            <label style={labelStyle}>Registration number</label>
            <input style={inputStyle} type="text" name="reg_number" value={form.reg_number} onChange={handleChange} />

            <label style={labelStyle}>Phone number <span style={{ color: '#666' }}>(used for WhatsApp/SMS contact)</span></label>
            <input
              style={inputStyle}
              type="tel"
              name="phone_number"
              placeholder="e.g. 0712345678"
              value={form.phone_number}
              onChange={handleChange}
              required
            />

            <label style={labelStyle}>Campus</label>
            <select style={inputStyle} name="campus" value={form.campus} onChange={handleChange}>
              <option value="main">Main Campus</option>
              <option value="kericho_town">Town Campus</option>
              <option value="kapkatet">Kapkatet Campus</option>
            </select>

            {error && <p style={{ color: '#e57373', fontSize: '13px' }}>{error}</p>}

            <button style={buttonStyle} type="submit" disabled={loading}>
              {loading ? 'Sending code...' : 'Sign Up'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleVerify}>
            <h3 style={{ fontSize: '16px' }}>Enter verification code</h3>
            <p style={{ fontSize: '13px', color: '#aaa' }}>We sent a code to {form.university_email}</p>

            <label style={labelStyle}>Verification code</label>
            <input style={inputStyle} type="text" value={code} onChange={(e) => setCode(e.target.value)} required />

            {error && <p style={{ color: '#e57373', fontSize: '13px' }}>{error}</p>}

            <button style={buttonStyle} type="submit" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default SignUp;