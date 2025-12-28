import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const VerifyEmailPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, error, expired, already_verified
  const [message, setMessage] = useState('');

  useEffect(() => {
    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    try {
      const response = await axios.get(`/api/auth/verify-email/${token}`);
      
      if (response.data.alreadyVerified) {
        setStatus('already_verified');
        setMessage('Your email is already verified!');
      } else {
        setStatus('success');
        setMessage(response.data.message || 'Email verified successfully!');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (error) {
      console.error('Verification error:', error);
      
      if (error.response?.data?.expired) {
        setStatus('expired');
        setMessage(error.response.data.error);
      } else {
        setStatus('error');
        setMessage(error.response?.data?.error || 'Verification failed. Please try again.');
      }
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'verifying':
        return '⏳';
      case 'success':
        return '✅';
      case 'already_verified':
        return '✓';
      case 'expired':
        return '⏰';
      case 'error':
        return '❌';
      default:
        return '📧';
    }
  };

  const getColor = () => {
    switch (status) {
      case 'success':
      case 'already_verified':
        return 'var(--emerald)';
      case 'error':
      case 'expired':
        return 'var(--crimson)';
      default:
        return 'var(--nepal-blue)';
    }
  };

  return (
    <div 
      className="container" 
      style={{ 
        marginTop: '6rem', 
        marginBottom: '4rem',
        maxWidth: '600px',
        textAlign: 'center'
      }}
    >
      <div 
        className="card"
        style={{
          padding: '3rem 2rem',
          textAlign: 'center'
        }}
      >
        {/* Icon */}
        <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>
          {getIcon()}
        </div>

        {/* Title */}
        <h1 style={{ 
          fontSize: '2rem', 
          marginBottom: '1rem',
          color: getColor()
        }}>
          {status === 'verifying' && 'Verifying Your Email...'}
          {status === 'success' && 'Email Verified!'}
          {status === 'already_verified' && 'Already Verified'}
          {status === 'expired' && 'Link Expired'}
          {status === 'error' && 'Verification Failed'}
        </h1>

        {/* Message */}
        <p style={{ 
          fontSize: '1.125rem', 
          color: 'var(--charcoal)',
          marginBottom: '2rem',
          lineHeight: 1.6
        }}>
          {message}
        </p>

        {/* Loading spinner */}
        {status === 'verifying' && (
          <div className="spinner" style={{ margin: '2rem auto' }}></div>
        )}

        {/* Success message */}
        {status === 'success' && (
          <>
            <div 
              style={{
                background: 'rgba(46, 139, 87, 0.1)',
                border: '2px solid var(--emerald)',
                borderRadius: 'var(--radius-md)',
                padding: '1.5rem',
                marginBottom: '2rem'
              }}
            >
              <p style={{ margin: 0, color: 'var(--emerald)', fontWeight: 600 }}>
                🎉 Welcome to the Nepali Diaspora Community!
              </p>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9375rem', color: 'var(--charcoal)' }}>
                You now have full access to all features.
              </p>
            </div>
            
            <p style={{ fontSize: '0.9375rem', color: 'var(--warm-gray)', marginBottom: '1rem' }}>
              Redirecting to login page...
            </p>
          </>
        )}

        {/* Already verified */}
        {status === 'already_verified' && (
          <Link to="/login" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Go to Login
          </Link>
        )}

        {/* Expired token */}
        {status === 'expired' && (
          <div>
            <div 
              style={{
                background: 'rgba(220, 20, 60, 0.1)',
                border: '2px solid var(--crimson)',
                borderRadius: 'var(--radius-md)',
                padding: '1.5rem',
                marginBottom: '2rem'
              }}
            >
              <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--charcoal)' }}>
                Don't worry! You can request a new verification link.
              </p>
            </div>
            
            <Link to="/resend-verification" className="btn btn-primary">
              Request New Verification Link
            </Link>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div>
            <div 
              style={{
                background: 'rgba(220, 20, 60, 0.1)',
                border: '2px solid var(--crimson)',
                borderRadius: 'var(--radius-md)',
                padding: '1.5rem',
                marginBottom: '2rem'
              }}
            >
              <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--charcoal)' }}>
                The verification link may be invalid or expired.
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/resend-verification" className="btn btn-primary">
                Request New Link
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Back to Login
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Help section */}
      <div className="card mt-3" style={{ background: 'var(--off-white)', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.125rem', marginBottom: '0.75rem' }}>Need Help?</h3>
        <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--warm-gray)' }}>
          If you're having trouble verifying your email, please contact us at{' '}
          <a href="mailto:support@nepalidiaspora.com" style={{ color: 'var(--crimson)', fontWeight: 600 }}>
            support@nepalidiaspora.com
          </a>
        </p>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
