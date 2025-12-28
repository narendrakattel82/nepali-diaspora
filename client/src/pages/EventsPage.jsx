import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    upcoming: true,
    type: '',
    country: ''
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.upcoming) params.append('upcoming', 'true');
      if (filter.type) params.append('type', filter.type);
      if (filter.country) params.append('country', filter.country);

      const [eventsRes, festivalsRes] = await Promise.all([
        axios.get(`/api/events?${params}`),
        axios.get('/api/festivals')
      ]);

      setEvents(eventsRes.data.events);
      setFestivals(festivalsRes.data.festivals);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleRsvp = async (eventId, status) => {
    try {
      await axios.post(`/api/events/${eventId}/rsvp`, 
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
      );
      fetchData(); // Refresh events
    } catch (error) {
      console.error('RSVP error:', error);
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
          <h1>Community Events</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Celebrate festivals, join meetups, and connect with Nepalis worldwide
          </p>
        </div>
        {isAuthenticated && (
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            + Create Event
          </button>
        )}
      </div>

      <div className="layout-sidebar">
        <div>
          {/* Filters */}
          <div className="card mb-2">
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <select
                className="form-select"
                value={filter.type}
                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                style={{ flex: '1', minWidth: '150px' }}
              >
                <option value="">All Types</option>
                <option value="festival">Festival</option>
                <option value="meetup">Meetup</option>
                <option value="virtual">Virtual Event</option>
                <option value="cultural">Cultural Event</option>
              </select>

              <input
                type="text"
                className="form-input"
                placeholder="Filter by country"
                value={filter.country}
                onChange={(e) => setFilter({ ...filter, country: e.target.value })}
                style={{ flex: '1', minWidth: '150px' }}
              />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={filter.upcoming}
                  onChange={(e) => setFilter({ ...filter, upcoming: e.target.checked })}
                />
                Upcoming only
              </label>
            </div>
          </div>

          {/* Upcoming Events */}
          {/* Virtual Events Section */}
          {events.filter(e => e.is_virtual || e.event_format === 'virtual' || e.event_format === 'hybrid').length > 0 && (
            <>
              <div 
                className="card mb-3"
                style={{ 
                  background: 'linear-gradient(135deg, var(--nepal-blue) 0%, #0277bd 100%)',
                  color: 'white'
                }}
              >
                <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>🎥 Virtual Events & Live Streams</h2>
                <p style={{ margin: 0, opacity: 0.9 }}>
                  Join talks, cultural performances, and Q&A sessions from anywhere in the world
                </p>
              </div>

              <div className="grid mb-3">
                {events
                  .filter(e => e.is_virtual || e.event_format === 'virtual' || e.event_format === 'hybrid')
                  .slice(0, 6)
                  .map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onRsvp={handleRsvp}
                      isAuthenticated={isAuthenticated}
                    />
                  ))}
              </div>
            </>
          )}

          <h2 className="mb-2">All Upcoming Events</h2>
          {events.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: 'var(--warm-gray)' }}>
                No events found. {isAuthenticated && 'Be the first to create one!'}
              </p>
            </div>
          ) : (
            <div className="grid">
              {events.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onRsvp={handleRsvp}
                  isAuthenticated={isAuthenticated}
                />
              ))}
            </div>
          )}

          {/* Festival Calendar */}
          <h2 className="mb-2 mt-3">Nepali Festivals 2024</h2>
          <div className="grid grid-2">
            {festivals.map((festival, index) => (
              <div key={index} className="card">
                <div className="flex items-center gap-2 mb-1">
                  <h3 style={{ margin: 0, color: 'var(--crimson)' }}>{festival.name}</h3>
                  <span style={{ color: 'var(--warm-gray)', fontSize: '0.875rem' }}>
                    {festival.name_nepali}
                  </span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--nepal-blue)', fontWeight: 600, marginBottom: '0.5rem' }}>
                  {festival.month} • {festival.duration}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  {festival.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Quick Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {events.length}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Upcoming Events
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {events.reduce((sum, e) => sum + (e.attendee_count || 0), 0)}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Total Attendees
                </p>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Event Types</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { icon: '🎉', name: 'Festivals', type: 'festival' },
                { icon: '🤝', name: 'Meetups', type: 'meetup' },
                { icon: '💻', name: 'Virtual Events', type: 'virtual' },
                { icon: '🎭', name: 'Cultural Events', type: 'cultural' }
              ].map(item => (
                <button
                  key={item.type}
                  onClick={() => setFilter({ ...filter, type: item.type })}
                  style={{
                    padding: '0.75rem',
                    background: filter.type === item.type ? 'var(--crimson)' : 'rgba(220, 20, 60, 0.1)',
                    color: filter.type === item.type ? 'white' : 'var(--charcoal)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: 500,
                    transition: 'all 0.3s ease'
                  }}
                >
                  {item.icon} {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Upcoming Festivals</h3>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.875rem' }}>
              <li style={{ marginBottom: '0.5rem', color: 'var(--warm-gray)' }}>
                🎉 Dashain - October
              </li>
              <li style={{ marginBottom: '0.5rem', color: 'var(--warm-gray)' }}>
                🪔 Tihar - November
              </li>
              <li style={{ marginBottom: '0.5rem', color: 'var(--warm-gray)' }}>
                🎨 Holi - March
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Create Event Modal */}
      {showCreateModal && (
        <CreateEventModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

// Event Card Component
const EventCard = ({ event, onRsvp, isAuthenticated }) => {
  const [showDetails, setShowDetails] = useState(false);
  const isVirtual = event.is_virtual || event.event_format === 'virtual' || event.event_format === 'hybrid';
  const isLive = event.stream_url && new Date(event.start_date) <= new Date();

  const getFormatBadge = () => {
    if (event.event_format === 'hybrid') {
      return { text: '🌐 Hybrid', color: 'var(--gold)' };
    } else if (isVirtual) {
      return { text: '💻 Virtual', color: 'var(--nepal-blue)' };
    } else {
      return { text: '📍 In-Person', color: 'var(--emerald)' };
    }
  };

  const formatBadge = getFormatBadge();

  const getPlatformIcon = (platform) => {
    const icons = {
      youtube: '▶️',
      zoom: '💻',
      facebook: '👥',
      twitch: '🎮',
      instagram: '📷',
      custom: '🎥'
    };
    return icons[platform] || '🎥';
  };

  return (
    <div className="card" style={{ cursor: 'pointer' }} onClick={() => setShowDetails(!showDetails)}>
      {/* Live Badge */}
      {isLive && (
        <div style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          background: 'var(--crimson)',
          color: 'white',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--radius-xl)',
          fontWeight: 700,
          fontSize: '0.875rem',
          animation: 'pulse 2s infinite',
          zIndex: 1
        }}>
          🔴 LIVE NOW
        </div>
      )}

      <div className="flex items-center justify-between mb-1">
        <h3 style={{ margin: 0, flex: 1, paddingRight: '1rem' }}>{event.title}</h3>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span
            className="category-badge"
            style={{
              background: event.event_type === 'festival' ? 'var(--saffron)' :
                         event.event_type === 'virtual' ? 'var(--nepal-blue)' : 'var(--emerald)'
            }}
          >
            {event.event_type}
          </span>
          <span
            className="category-badge"
            style={{ background: formatBadge.color }}
          >
            {formatBadge.text}
          </span>
        </div>
      </div>

      <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '0.5rem' }}>
        📅 {new Date(event.start_date).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
        {event.timezone && event.timezone !== 'UTC' && (
          <span style={{ marginLeft: '0.5rem', fontWeight: 600 }}>
            ({event.timezone.split('/')[1]?.replace('_', ' ') || event.timezone})
          </span>
        )}
      </p>

      {/* Virtual Event Info */}
      {isVirtual && event.streaming_platform && (
        <p style={{ fontSize: '0.875rem', color: 'var(--nepal-blue)', marginBottom: '0.5rem', fontWeight: 600 }}>
          {getPlatformIcon(event.streaming_platform)} {event.streaming_platform === 'custom' ? 'Live Stream' : event.streaming_platform.charAt(0).toUpperCase() + event.streaming_platform.slice(1)}
          {event.chat_enabled && ' • 💬 Live Chat'}
        </p>
      )}

      {/* Location for in-person or hybrid */}
      {(event.event_format === 'in-person' || event.event_format === 'hybrid') && event.city && (
        <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '0.5rem' }}>
          📍 {event.city}, {event.country}
        </p>
      )}

      <p style={{ marginTop: '0.75rem', marginBottom: '1rem' }}>
        {event.description?.substring(0, 150)}
        {event.description?.length > 150 && '...'}
      </p>

      <div className="flex items-center justify-between" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="flex items-center gap-2">
          <span style={{ fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
            👥 {event.attendee_count || 0} attending
          </span>
          {event.max_attendees && (
            <span style={{ fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
              / {event.max_attendees} max
            </span>
          )}
        </div>

        <div className="flex gap-1" onClick={(e) => e.stopPropagation()} style={{ flexWrap: 'wrap' }}>
          {/* Join Stream Button */}
          {isVirtual && event.stream_url && (
            <a
              href={event.stream_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.875rem',
                background: isLive ? 'var(--crimson)' : 'var(--nepal-blue)',
                color: 'white',
                textDecoration: 'none',
                fontWeight: 600
              }}
            >
              {isLive ? '🔴 Join Live Stream' : '🎥 View Stream Link'}
            </a>
          )}

          {/* Chat/Q&A Button */}
          {isVirtual && event.chat_enabled && event.chat_url && (
            <a
              href={event.chat_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.875rem',
                textDecoration: 'none'
              }}
            >
              💬 Q&A
            </a>
          )}

          {/* RSVP Buttons */}
          {isAuthenticated && (
            <>
              <button
                onClick={() => onRsvp(event.id, 'going')}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: 'var(--emerald)',
                  color: 'white'
                }}
              >
                ✓ Going
              </button>
              <button
                onClick={() => onRsvp(event.id, 'interested')}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: 'var(--gold)',
                  color: 'white'
                }}
              >
                ⭐ Interested
              </button>
            </>
          )}
        </div>
      </div>

      {/* Registration Notice */}
      {event.requires_registration && (
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem',
          background: 'rgba(220, 20, 60, 0.1)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.875rem',
          color: 'var(--crimson)',
          fontWeight: 600
        }}>
          ⚠️ Registration required to attend this event
        </div>
      )}
    </div>
  );
};

// Create Event Modal Component
const CreateEventModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_type: 'meetup',
    start_date: '',
    end_date: '',
    location: '',
    country: '',
    city: '',
    is_virtual: false,
    event_format: 'in-person', // in-person, virtual, hybrid
    virtual_link: '',
    streaming_platform: 'youtube', // youtube, zoom, facebook, twitch, custom
    stream_url: '',
    chat_enabled: false,
    chat_url: '',
    requires_registration: false,
    max_attendees: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    tags: []
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/events', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      onSuccess();
    } catch (error) {
      console.error('Create event error:', error);
      alert('Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '2rem'
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-2">Create New Event</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Event Title *</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Event Type *</label>
              <select
                className="form-select"
                value={formData.event_type}
                onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                required
              >
                <option value="meetup">Meetup</option>
                <option value="festival">Festival</option>
                <option value="virtual">Virtual Event</option>
                <option value="cultural">Cultural Event</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Start Date *</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Event Format *</label>
            <select
              className="form-select"
              value={formData.event_format}
              onChange={(e) => {
                const format = e.target.value;
                setFormData({ 
                  ...formData, 
                  event_format: format,
                  is_virtual: format === 'virtual' || format === 'hybrid'
                });
              }}
              required
            >
              <option value="in-person">In-Person Only</option>
              <option value="virtual">Virtual Only</option>
              <option value="hybrid">Hybrid (Both In-Person & Virtual)</option>
            </select>
          </div>

          {/* Virtual/Hybrid Event Fields */}
          {(formData.event_format === 'virtual' || formData.event_format === 'hybrid') && (
            <div style={{ 
              border: '2px solid var(--nepal-blue)', 
              borderRadius: 'var(--radius-md)', 
              padding: '1rem',
              marginBottom: '1rem',
              background: 'rgba(0, 92, 140, 0.05)'
            }}>
              <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', color: 'var(--nepal-blue)' }}>
                🎥 Virtual Event Details
              </h3>

              <div className="form-group">
                <label className="form-label">Streaming Platform *</label>
                <select
                  className="form-select"
                  value={formData.streaming_platform}
                  onChange={(e) => setFormData({ ...formData, streaming_platform: e.target.value })}
                  required
                >
                  <option value="youtube">YouTube Live</option>
                  <option value="zoom">Zoom</option>
                  <option value="facebook">Facebook Live</option>
                  <option value="twitch">Twitch</option>
                  <option value="instagram">Instagram Live</option>
                  <option value="custom">Custom Platform</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Stream URL *</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://youtube.com/watch?v=... or https://zoom.us/j/..."
                  value={formData.stream_url}
                  onChange={(e) => setFormData({ ...formData, stream_url: e.target.value })}
                  required
                />
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
                  📺 Link where attendees will watch the live stream
                </p>
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Timezone</label>
                  <select
                    className="form-select"
                    value={formData.timezone}
                    onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  >
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="America/Chicago">Central Time (CT)</option>
                    <option value="America/Denver">Mountain Time (MT)</option>
                    <option value="America/Los_Angeles">Pacific Time (PT)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Asia/Kathmandu">Nepal Time (NPT)</option>
                    <option value="Asia/Dubai">Dubai (GST)</option>
                    <option value="Australia/Sydney">Sydney (AEST)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Max Attendees</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Leave empty for unlimited"
                    value={formData.max_attendees}
                    onChange={(e) => setFormData({ ...formData, max_attendees: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.chat_enabled}
                    onChange={(e) => setFormData({ ...formData, chat_enabled: e.target.checked })}
                  />
                  <span>Enable Live Chat/Q&A</span>
                </label>
              </div>

              {formData.chat_enabled && (
                <div className="form-group">
                  <label className="form-label">Chat/Q&A URL (optional)</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://slido.com/... or leave empty for platform's built-in chat"
                    value={formData.chat_url}
                    onChange={(e) => setFormData({ ...formData, chat_url: e.target.value })}
                  />
                </div>
              )}

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.requires_registration}
                    onChange={(e) => setFormData({ ...formData, requires_registration: e.target.checked })}
                  />
                  <span>Requires Registration</span>
                </label>
              </div>
            </div>
          )}

          {/* In-Person/Hybrid Location Fields */}
          {(formData.event_format === 'in-person' || formData.event_format === 'hybrid') && (
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Country *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  required={formData.event_format === 'in-person'}
                />
              </div>

              <div className="form-group">
                <label className="form-label">City *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required={formData.event_format === 'in-person'}
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-2">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Event'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventsPage;
