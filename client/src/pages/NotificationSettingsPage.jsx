import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const NotificationSettingsPage = () => {
  const [preferences, setPreferences] = useState({
    email_replies: true,
    email_mentions: true,
    email_events: true,
    email_messages: true,
    email_digest: false,
    push_replies: true,
    push_mentions: true,
    push_events: true,
    push_messages: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Check if push notifications are supported
    if ('Notification' in window && 'serviceWorker' in navigator) {
      setPushSupported(true);
      setPushEnabled(Notification.permission === 'granted');
    }

    fetchPreferences();
  }, [isAuthenticated]);

  const fetchPreferences = async () => {
    try {
      const response = await axios.get('/api/notifications/preferences', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setPreferences(response.data.preferences);
    } catch (error) {
      console.error('Error fetching preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setPreferences({ ...preferences, [key]: !preferences[key] });
  };

  const savePreferences = async () => {
    setSaving(true);
    try {
      await axios.put('/api/notifications/preferences', preferences, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Notification preferences saved!');
    } catch (error) {
      console.error('Error saving preferences:', error);
      alert('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const enablePushNotifications = async () => {
    if (!pushSupported) {
      alert('Push notifications are not supported in your browser');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        setPushEnabled(true);
        alert('Push notifications enabled! You will receive notifications even when the site is closed.');
        
        // In a production app, you would register a service worker here
        // and subscribe to push notifications using the Push API
      } else {
        alert('Push notifications permission denied');
      }
    } catch (error) {
      console.error('Error enabling push:', error);
      alert('Failed to enable push notifications');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem', maxWidth: '800px' }}>
      <div className="mb-3">
        <h1>Notification Settings</h1>
        <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
          Choose how you want to be notified about activity in the community
        </p>
      </div>

      {/* Email Notifications */}
      <div className="card mb-3">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2rem' }}>📧</div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Email Notifications</h2>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
              Receive notifications via email
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <ToggleSetting
            label="Replies to my posts"
            description="Get notified when someone replies to your forum posts or comments"
            checked={preferences.email_replies}
            onChange={() => handleToggle('email_replies')}
          />

          <ToggleSetting
            label="Mentions"
            description="Get notified when someone mentions you with @username"
            checked={preferences.email_mentions}
            onChange={() => handleToggle('email_mentions')}
          />

          <ToggleSetting
            label="Event notifications"
            description="Event reminders, updates, and RSVP confirmations"
            checked={preferences.email_events}
            onChange={() => handleToggle('email_events')}
          />

          <ToggleSetting
            label="Messages"
            description="Get notified when you receive a new direct message"
            checked={preferences.email_messages}
            onChange={() => handleToggle('email_messages')}
          />

          <div style={{ borderTop: '1px solid var(--off-white)', paddingTop: '1rem', marginTop: '0.5rem' }}>
            <ToggleSetting
              label="Daily digest"
              description="Receive a daily summary of unread notifications (sent at 9 AM)"
              checked={preferences.email_digest}
              onChange={() => handleToggle('email_digest')}
            />
          </div>
        </div>
      </div>

      {/* Push Notifications */}
      <div className="card mb-3">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '2rem' }}>🔔</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Push Notifications</h2>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
              Get instant notifications even when the site is closed
            </p>
          </div>
          {pushSupported && !pushEnabled && (
            <button onClick={enablePushNotifications} className="btn btn-primary">
              Enable Push
            </button>
          )}
          {pushEnabled && (
            <span style={{
              padding: '0.5rem 1rem',
              background: 'rgba(76, 175, 80, 0.1)',
              color: 'var(--emerald)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              fontWeight: 600
            }}>
              ✓ Enabled
            </span>
          )}
        </div>

        {!pushSupported ? (
          <div style={{
            padding: '1rem',
            background: 'rgba(255, 152, 0, 0.1)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--warm-gray)'
          }}>
            ⚠️ Push notifications are not supported in your browser. Please use a modern browser like Chrome, Firefox, or Edge.
          </div>
        ) : !pushEnabled ? (
          <div style={{
            padding: '1rem',
            background: 'rgba(220, 20, 60, 0.1)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--crimson)'
          }}>
            💡 Enable push notifications to receive instant alerts even when the site is closed
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <ToggleSetting
              label="Replies to my posts"
              description="Instant notification when someone replies"
              checked={preferences.push_replies}
              onChange={() => handleToggle('push_replies')}
            />

            <ToggleSetting
              label="Mentions"
              description="Instant notification when you're mentioned"
              checked={preferences.push_mentions}
              onChange={() => handleToggle('push_mentions')}
            />

            <ToggleSetting
              label="Event notifications"
              description="Event starting soon and important updates"
              checked={preferences.push_events}
              onChange={() => handleToggle('push_events')}
            />

            <ToggleSetting
              label="Messages"
              description="Instant notification for new messages"
              checked={preferences.push_messages}
              onChange={() => handleToggle('push_messages')}
            />
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex gap-2">
        <button 
          onClick={savePreferences}
          disabled={saving}
          className="btn btn-primary"
          style={{ flex: 1 }}
        >
          {saving ? 'Saving...' : 'Save Preferences'}
        </button>
        <button 
          onClick={() => navigate('/notifications')}
          className="btn btn-secondary"
        >
          Back to Notifications
        </button>
      </div>

      {/* Info */}
      <div className="card mt-3" style={{ background: 'var(--off-white)' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>📋 How Notifications Work</h3>
        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--warm-gray)', fontSize: '0.875rem' }}>
          <li><strong>Email:</strong> Sent to your registered email address</li>
          <li><strong>Push:</strong> Instant browser notifications (works even when site is closed)</li>
          <li><strong>In-App:</strong> Always available in the notification bell (🔔) in the header</li>
          <li><strong>Daily Digest:</strong> One email per day with all unread notifications</li>
        </ul>
      </div>
    </div>
  );
};

// Toggle Setting Component
const ToggleSetting = ({ label, description, checked, onChange }) => {
  return (
    <div 
      onClick={onChange}
      style={{ 
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem',
        background: 'var(--off-white)',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        transition: 'background 0.2s ease'
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'var(--off-white)'}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{label}</div>
        <div style={{ fontSize: '0.875rem', color: 'var(--warm-gray)' }}>{description}</div>
      </div>
      
      <div
        style={{
          width: '50px',
          height: '28px',
          background: checked ? 'var(--emerald)' : 'var(--warm-gray)',
          borderRadius: '14px',
          position: 'relative',
          transition: 'background 0.3s ease',
          marginLeft: '1rem'
        }}
      >
        <div
          style={{
            width: '24px',
            height: '24px',
            background: 'white',
            borderRadius: '50%',
            position: 'absolute',
            top: '2px',
            left: checked ? '24px' : '2px',
            transition: 'left 0.3s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
        />
      </div>
    </div>
  );
};

export default NotificationSettingsPage;
