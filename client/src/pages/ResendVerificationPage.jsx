import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ResendVerificationPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(''); // success, error
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    setMessage('');

    try {
      const response = await axios.post('/api/auth/resend-verification', { email });
      setStatus('success');
      setMessage(response.data.message || 'Verification email sent! Please check your inbox.');
      setEmail('');
    } catch (error) {
      console.error('Resend error:', error);
      setStatus('error');
      setMessage(error.response?.data?.error || 'Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="container" 
      style={{ 
        marginTop: '6rem', 
        marginBottom: '4rem',
        maxWidth: '500px'
      }}
    >
      <div className="card" style={{ padding: '2.5rem 2rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📧</div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            Resend Verification Email
          </h1>
          <p style={{ color: 'var(--warm-gray)', margin: 0 }}>
            Enter your email address to receive a new verification link
          </p>
        </div>

        {/* Status messages */}
        {status === 'success' && (
          <div 
            style={{
              background: 'rgba(46, 139, 87, 0.1)',
              border: '2px solid var(--emerald)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}
          >
            <p style={{ margin: 0, color: 'var(--emerald)', fontWeight: 600 }}>
              ✅ {message}
            </p>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', color: 'var(--charcoal)' }}>
              Check your spam folder if you don't see it in your inbox.
            </p>
          </div>
        )}

        {status === 'error' && (
          <div 
            style={{
              background: 'rgba(220, 20, 60, 0.1)',
              border: '2px solid var(--crimson)',
              borderRadius: 'var(--radius-md)',
              padding: '1rem',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}
          >
            <p style={{ margin: 0, color: 'var(--crimson)', fontWeight: 600 }}>
              ❌ {message}
            </p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send Verification Email'}
          </button>
        </form>

        {/* Back to login */}
        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link 
            to="/login" 
            style={{ 
              color: 'var(--crimson)', 
              textDecoration: 'none',
              fontSize: '0.9375rem',
              fontWeight: 600
            }}
          >
            ← Back to Login
          </Link>
        </div>
      </div>

      {/* Info card */}
      <div className="card mt-2" style={{ background: 'var(--off-white)', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>📋 What happens next?</h3>
        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--warm-gray)', fontSize: '0.9375rem' }}>
          <li>We'll send a verification link to your email</li>
          <li>Click the link to verify your account</li>
          <li>The link expires in 24 hours</li>
          <li>Once verified, you'll have full access</li>
        </ul>
      </div>
    </div>
  );
};

export default ResendVerificationPage;
