import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const EmailVerificationBanner = () => {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Don't show if user is verified, not logged in, or dismissed
  if (!user || user.email_verified || dismissed) {
    return null;
  }

  const handleResend = async () => {
    setSending(true);
    try {
      await axios.post('/api/auth/resend-verification', { email: user.email });
      setSent(true);
      setTimeout(() => setSent(false), 5000); // Hide success message after 5 seconds
    } catch (error) {
      console.error('Resend error:', error);
      alert('Failed to send verification email. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div 
      style={{
        background: 'linear-gradient(135deg, #FF9933 0%, #D4AF37 100%)',
        color: 'white',
        padding: '1rem',
        textAlign: 'center',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        position: 'relative',
        zIndex: 50
      }}
    >
      <div className="container">
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Message */}
          <div style={{ flex: 1, minWidth: '200px', textAlign: 'left' }}>
            <strong style={{ fontSize: '1rem' }}>📧 Please verify your email address</strong>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', opacity: 0.9 }}>
              {sent 
                ? '✅ Verification email sent! Check your inbox.'
                : 'Check your inbox for a verification link to access all features.'
              }
            </p>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {!sent && (
              <button
                onClick={handleResend}
                disabled={sending}
                style={{
                  background: 'white',
                  color: '#FF9933',
                  border: 'none',
                  padding: '0.5rem 1.5rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  cursor: sending ? 'not-allowed' : 'pointer',
                  fontSize: '0.875rem',
                  opacity: sending ? 0.7 : 1
                }}
              >
                {sending ? 'Sending...' : 'Resend Email'}
              </button>
            )}

            <button
              onClick={() => setDismissed(true)}
              style={{
                background: 'transparent',
                border: '2px solid white',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationBanner;
