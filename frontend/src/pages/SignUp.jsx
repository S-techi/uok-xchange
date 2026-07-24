 import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Repeat } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function SignUp() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [mode, setMode] = useState('signup'); // 'signup' or 'login'
  const [step, setStep] = useState('details');
  const [form, setForm] = useState({
    name: '',
    university_email: '',
    reg_number: '',
    campus: 'main',
    phone_number: ''
  });
  const [loginEmail, setLoginEmail] = useState('');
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
      await api.post('/auth/signup', form);
      setStep('code');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleLoginRequest(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/login', { university_email: loginEmail });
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
    const emailToVerify = mode === 'signup' ? form.university_email : loginEmail;
    try {
      const res = await api.post('/auth/verify', {
        university_email: emailToVerify,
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

  function switchMode(newMode) {
    setMode(newMode);
    setStep('details');
    setError('');
    setCode('');
  }

  const inputStyle = {
    width: '100%',
    padding: '10px',
    margin: '6px 0 14px',
    background: 'var(--surface-2)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    boxSizing: 'border-box',
    fontSize: '14px'
  };

  const labelStyle = { fontSize: '13px', color: 'var(--text-muted)' };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    border: 'none',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer'
  };

  const tabStyle = (active) => ({
    flex: 1,
    padding: '9px',
    textAlign: 'center',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    borderRadius: '8px',
    background: active ? 'var(--accent-solid)' : 'transparent',
    color: active ? '#fff' : 'var(--text-muted)'
  });

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      color: 'var(--text)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      paddingTop: '40px'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '360px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '18px',
        padding: '28px 24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <div className="gradient-bg" style={{ width: '28px', height: '28px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Repeat size={15} color="#fff" strokeWidth={2.5} />
          </div>
          <h2 style={{ margin: 0 }}>UoK Xchange</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: 0, marginBottom: '18px' }}>
          Swap items and skills with verified comrades
        </p>

        {step === 'details' && (
          <div style={{ display: 'flex', gap: '6px', background: 'var(--surface-2)', padding: '4px', borderRadius: '10px', marginBottom: '20px' }}>
            <span style={tabStyle(mode === 'login')} onClick={() => switchMode('login')}>Log In</span>
            <span style={tabStyle(mode === 'signup')} onClick={() => switchMode('signup')}>Sign Up</span>
          </div>
        )}

        {step === 'details' && mode === 'login' && (
          <form onSubmit={handleLoginRequest}>
            <h3 style={{ fontSize: '16px' }}>Welcome back</h3>

            <label style={labelStyle}>University email</label>
            <input
              style={inputStyle}
              type="email"
              placeholder="your full university email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />
            <p style={{ fontSize: '11px', color: '#999', marginTop: '-10px', marginBottom: '14px' }}>
              The official email issued to you by the university (usually based on your registration number)
            </p>

            {error && <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>}

            <button className="gradient-bg" style={buttonStyle} type="submit" disabled={loading}>
              {loading ? 'Sending code...' : 'Send login code'}
            </button>
          </form>
        )}

        {step === 'details' && mode === 'signup' && (
          <form onSubmit={handleSignup}>
            <h3 style={{ fontSize: '16px' }}>Create your account</h3>

            <label style={labelStyle}>Full name</label>
            <input style={inputStyle} type="text" name="name" value={form.name} onChange={handleChange} required />

            <label style={labelStyle}>University email</label>
            <input
              style={inputStyle}
              type="email"
              name="university_email"
              placeholder="your full university email"
              value={form.university_email}
              onChange={handleChange}
              required
            />
            <p style={{ fontSize: '11px', color: '#999', marginTop: '-10px', marginBottom: '14px' }}>
              The official email issued to you by the university (usually based on your registration number)
            </p>

            <label style={labelStyle}>Registration number</label>
            <input style={inputStyle} type="text" name="reg_number" value={form.reg_number} onChange={handleChange} />

            <label style={labelStyle}>Phone number <span style={{ color: '#999' }}>(used for WhatsApp/SMS contact)</span></label>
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

            {error && <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>}

            <button className="gradient-bg" style={buttonStyle} type="submit" disabled={loading}>
              {loading ? 'Sending code...' : 'Sign Up'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleVerify}>
            <h3 style={{ fontSize: '16px' }}>Enter verification code</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              We sent a code to {mode === 'signup' ? form.university_email : loginEmail}
            </p>

            <label style={labelStyle}>Verification code</label>
            <input style={inputStyle} type="text" value={code} onChange={(e) => setCode(e.target.value)} required />

            {error && <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{error}</p>}

            <button className="gradient-bg" style={buttonStyle} type="submit" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>

            <p
              onClick={() => setStep('details')}
              style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '14px', cursor: 'pointer' }}
            >
              ← Back
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export default SignUp;