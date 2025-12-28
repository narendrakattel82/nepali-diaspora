import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // all, unread
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchNotifications();
  }, [isAuthenticated, filter]);

  const fetchNotifications = async () => {
    try {
      const params = new URLSearchParams();
      if (filter === 'unread') {
        params.append('unread_only', 'true');
      }

      const response = await axios.get(`/api/notifications?${params}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(`/api/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all', {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    
    if (!window.confirm('Delete this notification?')) return;

    try {
      await axios.delete(`/api/notifications/${notificationId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      reply: '💬',
      mention: '@',
      event_reminder: '📅',
      event_update: '🎉',
      message: '✉️',
      like: '❤️',
      follow: '👤',
      rsvp: '✓'
    };
    return icons[type] || '🔔';
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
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
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1>Notifications</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        <Link to="/settings/notifications" className="btn btn-secondary">
          ⚙️ Settings
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="card mb-2">
        <div className="flex items-center justify-between" style={{ borderBottom: '2px solid var(--off-white)' }}>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'none',
                border: 'none',
                borderBottom: filter === 'all' ? '3px solid var(--crimson)' : '3px solid transparent',
                color: filter === 'all' ? 'var(--crimson)' : 'var(--warm-gray)',
                fontWeight: filter === 'all' ? 600 : 400,
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              All Notifications
            </button>
            <button
              onClick={() => setFilter('unread')}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'none',
                border: 'none',
                borderBottom: filter === 'unread' ? '3px solid var(--crimson)' : '3px solid transparent',
                color: filter === 'unread' ? 'var(--crimson)' : 'var(--warm-gray)',
                fontWeight: filter === 'unread' ? 600 : 400,
                cursor: 'pointer',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              Unread
              {unreadCount > 0 && (
                <span style={{
                  background: 'var(--crimson)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700
                }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="btn btn-outline"
              style={{ fontSize: '0.875rem' }}
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="card text-center">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔔</div>
          <h3>No notifications</h3>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            {filter === 'unread' 
              ? "You're all caught up! No unread notifications."
              : "You don't have any notifications yet."}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {notifications.map(notification => (
            <div
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className="card"
              style={{
                cursor: notification.link ? 'pointer' : 'default',
                background: notification.read ? 'white' : 'rgba(220, 20, 60, 0.05)',
                border: notification.read ? '1px solid rgba(0, 0, 0, 0.1)' : '2px solid var(--crimson)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (notification.link) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="flex gap-3">
                {/* Icon */}
                <div 
                  style={{ 
                    fontSize: '2rem',
                    flexShrink: 0
                  }}
                >
                  {getNotificationIcon(notification.type)}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '0.5rem'
                  }}>
                    <h3 style={{ 
                      margin: 0, 
                      fontSize: '1.125rem',
                      fontWeight: notification.read ? 500 : 700,
                      color: 'var(--charcoal)'
                    }}>
                      {notification.title}
                    </h3>
                    <button
                      onClick={(e) => deleteNotification(notification.id, e)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--warm-gray)',
                        cursor: 'pointer',
                        fontSize: '1.25rem',
                        padding: '0.25rem',
                        marginLeft: '1rem'
                      }}
                      title="Delete notification"
                    >
                      ×
                    </button>
                  </div>

                  <p style={{ 
                    color: 'var(--charcoal)',
                    margin: '0 0 0.5rem 0',
                    fontSize: '0.9375rem'
                  }}>
                    {notification.message}
                  </p>

                  <div style={{ 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '0.875rem',
                    color: 'var(--warm-gray)'
                  }}>
                    <span>⏰ {getTimeAgo(notification.created_at)}</span>
                    {!notification.read && (
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: 'var(--crimson)',
                        fontWeight: 600
                      }}>
                        <span style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: 'var(--crimson)'
                        }}></span>
                        New
                      </span>
                    )}
                    {notification.emailed && (
                      <span title="Email sent">📧 Emailed</span>
                    )}
                  </div>

                  {notification.related_username && (
                    <div style={{ 
                      marginTop: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.875rem',
                      color: 'var(--warm-gray)'
                    }}>
                      {notification.related_user_avatar ? (
                        <img 
                          src={notification.related_user_avatar} 
                          alt={notification.related_username}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%'
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: 'var(--nepal-blue)',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }}>
                          {notification.related_username[0].toUpperCase()}
                        </div>
                      )}
                      <span>
                        by <strong>{notification.related_user_name || notification.related_username}</strong>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Card */}
      <div className="card mt-3" style={{ background: 'var(--off-white)' }}>
        <h3 style={{ fontSize: '1.125rem', marginBottom: '0.75rem' }}>💡 About Notifications</h3>
        <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--warm-gray)' }}>
          <li>Get notified when someone replies to your posts</li>
          <li>Receive alerts when you're mentioned with @username</li>
          <li>Event reminders for RSVPed events</li>
          <li>Updates on events you're attending</li>
          <li>New message notifications</li>
        </ul>
        <p style={{ marginTop: '1rem', marginBottom: 0 }}>
          <Link to="/settings/notifications" style={{ color: 'var(--crimson)', fontWeight: 600 }}>
            Customize your notification preferences →
          </Link>
        </p>
      </div>
    </div>
  );
};

export default NotificationsPage;
