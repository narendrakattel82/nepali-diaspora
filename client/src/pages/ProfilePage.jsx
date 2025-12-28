import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({});
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [userThreads, setUserThreads] = useState([]);
  const [userPosts, setUserPosts] = useState([]);
  const { isAuthenticated, user, updateUser } = useAuth();
  const navigate = useNavigate();

  // Determine which user ID to use
  const effectiveUserId = userId || user?.id;
  const isOwnProfile = user?.id === effectiveUserId;

  useEffect(() => {
    // If no userId in URL and not authenticated, go to login
    if (!userId && !isAuthenticated) {
      navigate('/login');
      return;
    }

    // If no userId in URL but authenticated, redirect to own profile
    if (!userId && isAuthenticated && user?.id) {
      navigate(`/profile/${user.id}`, { replace: true });
      return;
    }

    // If we have a userId (from URL or user object), fetch profile
    if (effectiveUserId) {
      fetchProfile(effectiveUserId);
    }
  }, [userId, isAuthenticated, user?.id]);

  const fetchProfile = async (profileUserId) => {
    try {
      const headers = isAuthenticated 
        ? { Authorization: `Bearer ${localStorage.getItem('token')}` }
        : {};

      const response = await axios.get(`/api/profile/${profileUserId}`, { headers });
      setProfile(response.data.user);
      setStats(response.data.stats);
      setActivity(response.data.activity);
    } catch (error) {
      console.error('Error fetching profile:', error);
      setProfile(null); // Set to null to show "User Not Found"
    } finally {
      setLoading(false);
    }
  };

  const fetchUserThreads = async () => {
    if (!effectiveUserId) return;
    try {
      const response = await axios.get(`/api/profile/${effectiveUserId}/threads`);
      setUserThreads(response.data.threads);
    } catch (error) {
      console.error('Error fetching threads:', error);
    }
  };

  const fetchUserPosts = async () => {
    if (!effectiveUserId) return;
    try {
      const response = await axios.get(`/api/profile/${effectiveUserId}/posts`);
      setUserPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'threads') {
      fetchUserThreads();
    } else if (activeTab === 'posts') {
      fetchUserPosts();
    }
  }, [activeTab]);

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!profile && !loading) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="card text-center">
          <h2>User Not Found</h2>
          <p style={{ color: 'var(--warm-gray)', marginTop: '1rem' }}>
            The profile you're looking for doesn't exist or has been deleted.
          </p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  // Don't render profile content until we have the data
  if (!profile) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="layout-sidebar">
        <div>
          {/* Profile Header */}
          <div className="card mb-2">
            <div className="flex items-start gap-3">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username}
                  style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    border: '4px solid var(--crimson)'
                  }}
                />
              ) : (
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: 'var(--nepal-blue)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem',
                  fontWeight: 700,
                  border: '4px solid var(--crimson)'
                }}>
                  {profile.full_name?.[0] || profile.username[0]}
                </div>
              )}

              <div style={{ flex: 1 }}>
                <div className="flex items-center justify-between mb-1">
                  <div>
                    <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {profile.full_name || profile.username}
                      {profile.is_verified && (
                        <span style={{ color: 'var(--emerald)', fontSize: '1.5rem' }}>✓</span>
                      )}
                    </h1>
                    <p style={{ 
                      margin: 0, 
                      fontSize: '1.125rem', 
                      color: 'var(--warm-gray)',
                      marginTop: '0.25rem'
                    }}>
                      @{profile.username}
                    </p>
                  </div>

                  {isOwnProfile && (
                    <button
                      onClick={() => setEditing(!editing)}
                      className="btn btn-secondary"
                    >
                      {editing ? 'Cancel' : 'Edit Profile'}
                    </button>
                  )}
                </div>

                {profile.bio && (
                  <p style={{ 
                    marginTop: '1rem', 
                    marginBottom: '1rem',
                    fontSize: '1rem',
                    lineHeight: 1.6
                  }}>
                    {profile.bio}
                  </p>
                )}

                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: '1.5rem',
                  marginTop: '1rem',
                  fontSize: '0.875rem',
                  color: 'var(--warm-gray)'
                }}>
                  {profile.profession && (
                    <div className="flex items-center gap-1">
                      <span>💼</span>
                      <span>{profile.profession}</span>
                    </div>
                  )}
                  {profile.current_city && (
                    <div className="flex items-center gap-1">
                      <span>📍</span>
                      <span>{profile.current_city}, {profile.current_country}</span>
                    </div>
                  )}
                  {profile.nepal_origin_district && (
                    <div className="flex items-center gap-1">
                      <span>🏔️</span>
                      <span>From {profile.nepal_origin_district}, Nepal</span>
                    </div>
                  )}
                  {profile.website && (
                    <div className="flex items-center gap-1">
                      <span>🔗</span>
                      <a 
                        href={profile.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ color: 'var(--crimson)' }}
                      >
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <span>📅</span>
                    <span>Joined {new Date(profile.created_at).toLocaleDateString('en-US', { 
                      month: 'long', 
                      year: 'numeric' 
                    })}</span>
                  </div>
                </div>

                {profile.interests && profile.interests.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <p style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: 600, 
                      marginBottom: '0.5rem',
                      color: 'var(--charcoal)'
                    }}>
                      Interests:
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {profile.interests.map((interest, index) => (
                        <span
                          key={index}
                          style={{
                            padding: '0.25rem 0.75rem',
                            background: 'rgba(220, 20, 60, 0.1)',
                            color: 'var(--crimson)',
                            borderRadius: 'var(--radius-xl)',
                            fontSize: '0.875rem',
                            fontWeight: 500
                          }}
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          {editing && isOwnProfile && (
            <EditProfileForm
              profile={profile}
              onSave={(updatedProfile) => {
                setProfile(updatedProfile);
                setEditing(false);
                updateUser(updatedProfile);
              }}
              onCancel={() => setEditing(false)}
            />
          )}

          {/* Tabs */}
          <div className="card mb-2">
            <div className="flex gap-2" style={{ borderBottom: '2px solid var(--off-white)' }}>
              {['overview', 'threads', 'posts', 'activity'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'none',
                    border: 'none',
                    borderBottom: activeTab === tab ? '3px solid var(--crimson)' : '3px solid transparent',
                    color: activeTab === tab ? 'var(--crimson)' : 'var(--warm-gray)',
                    fontWeight: activeTab === tab ? 600 : 400,
                    cursor: 'pointer',
                    fontSize: '1rem',
                    textTransform: 'capitalize',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <OverviewTab stats={stats} />
          )}

          {activeTab === 'threads' && (
            <ThreadsTab threads={userThreads} />
          )}

          {activeTab === 'posts' && (
            <PostsTab posts={userPosts} />
          )}

          {activeTab === 'activity' && (
            <ActivityTab activity={activity} />
          )}
        </div>

        {/* Stats Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Statistics</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <StatItem 
                label="Threads Created" 
                value={stats.threadsCreated || 0}
                icon="💬"
              />
              <StatItem 
                label="Posts Created" 
                value={stats.postsCreated || 0}
                icon="📝"
              />
              <StatItem 
                label="Upvotes Received" 
                value={stats.upvotesReceived || 0}
                icon="⬆️"
                color="var(--emerald)"
              />
              <StatItem 
                label="Active Listings" 
                value={stats.marketplaceListings || 0}
                icon="🛍️"
              />
              <StatItem 
                label="Job Postings" 
                value={stats.jobPostings || 0}
                icon="💼"
              />
            </div>
          </div>

          {!isOwnProfile && isAuthenticated && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">Connect</h3>
              <Link
                to={`/messages/${effectiveUserId}`}
                className="btn btn-primary"
                style={{ width: '100%', textAlign: 'center' }}
              >
                📧 Send Message
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// Stat Item Component
const StatItem = ({ label, value, icon, color = 'var(--crimson)' }) => (
  <div>
    <div className="flex items-center gap-2">
      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
      <div>
        <p style={{ fontSize: '2rem', fontWeight: 700, color, margin: 0, lineHeight: 1 }}>
          {value}
        </p>
        <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
          {label}
        </p>
      </div>
    </div>
  </div>
);

// Overview Tab Component
const OverviewTab = ({ stats }) => (
  <div className="grid grid-2 gap-2">
    <div className="card">
      <h3 style={{ marginBottom: '1rem' }}>📊 Contribution Summary</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="flex justify-between">
          <span>Threads</span>
          <strong>{stats.threadsCreated || 0}</strong>
        </div>
        <div className="flex justify-between">
          <span>Posts</span>
          <strong>{stats.postsCreated || 0}</strong>
        </div>
        <div className="flex justify-between">
          <span>Upvotes</span>
          <strong style={{ color: 'var(--emerald)' }}>{stats.upvotesReceived || 0}</strong>
        </div>
      </div>
    </div>

    <div className="card">
      <h3 style={{ marginBottom: '1rem' }}>🏪 Marketplace & Jobs</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="flex justify-between">
          <span>Active Listings</span>
          <strong>{stats.marketplaceListings || 0}</strong>
        </div>
        <div className="flex justify-between">
          <span>Job Postings</span>
          <strong>{stats.jobPostings || 0}</strong>
        </div>
      </div>
    </div>
  </div>
);

// Threads Tab Component
const ThreadsTab = ({ threads }) => (
  <div>
    {threads.length === 0 ? (
      <div className="card text-center">
        <p style={{ color: 'var(--warm-gray)' }}>No threads yet</p>
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {threads.map(thread => (
          <Link
            key={thread.id}
            to={`/forum/thread/${thread.id}`}
            style={{ textDecoration: 'none' }}
          >
            <div className="thread-card">
              <h3 className="thread-title">{thread.title}</h3>
              <div className="thread-meta">
                <span 
                  className="category-badge"
                  style={{ background: thread.category_color }}
                >
                  {thread.category_name}
                </span>
                <span>•</span>
                <span>{new Date(thread.created_at).toLocaleDateString()}</span>
                <span>•</span>
                <span>👁️ {thread.view_count || 0} views</span>
                <span>•</span>
                <span>💬 {thread.reply_count || 0} replies</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    )}
  </div>
);

// Posts Tab Component
const PostsTab = ({ posts }) => (
  <div>
    {posts.length === 0 ? (
      <div className="card text-center">
        <p style={{ color: 'var(--warm-gray)' }}>No posts yet</p>
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {posts.map(post => (
          <div key={post.id} className="card">
            <Link 
              to={`/forum/thread/${post.thread_id}`}
              style={{ color: 'var(--crimson)', fontSize: '0.875rem', textDecoration: 'none' }}
            >
              in: {post.thread_title}
            </Link>
            <p style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>
              {post.content.substring(0, 200)}
              {post.content.length > 200 && '...'}
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
              {new Date(post.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Activity Tab Component
const ActivityTab = ({ activity }) => (
  <div>
    {activity.length === 0 ? (
      <div className="card text-center">
        <p style={{ color: 'var(--warm-gray)' }}>No recent activity</p>
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {activity.map((item, index) => (
          <div key={index} className="card">
            <div className="flex items-center gap-2">
              <span style={{ fontSize: '1.5rem' }}>
                {item.type === 'thread' && '💬'}
                {item.type === 'post' && '📝'}
                {item.type === 'listing' && '🛍️'}
              </span>
              <div style={{ flex: 1 }}>
                {item.type === 'thread' && (
                  <Link to={`/forum/thread/${item.id}`} style={{ textDecoration: 'none' }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>Created thread: {item.title}</p>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                      in {item.category_name}
                    </p>
                  </Link>
                )}
                {item.type === 'post' && (
                  <Link to={`/forum/thread/${item.thread_id}`} style={{ textDecoration: 'none' }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>Posted in: {item.thread_title}</p>
                    <p style={{ margin: 0, fontSize: '0.875rem' }}>
                      {item.content.substring(0, 100)}...
                    </p>
                  </Link>
                )}
                {item.type === 'listing' && (
                  <p style={{ margin: 0, fontWeight: 600 }}>Listed: {item.title}</p>
                )}
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--warm-gray)', marginTop: '0.25rem' }}>
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// Edit Profile Form Component
const EditProfileForm = ({ profile, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    full_name: profile.full_name || '',
    bio: profile.bio || '',
    current_country: profile.current_country || '',
    current_city: profile.current_city || '',
    nepal_origin_district: profile.nepal_origin_district || '',
    nepal_origin_municipality: profile.nepal_origin_municipality || '',
    profession: profile.profession || '',
    interests: profile.interests || [],
    website: profile.website || '',
    avatar_url: profile.avatar_url || ''
  });
  const [saving, setSaving] = useState(false);
  const [interestInput, setInterestInput] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await axios.put('/api/profile', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      onSave(response.data.user);
    } catch (error) {
      console.error('Update profile error:', error);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddInterest = () => {
    if (interestInput.trim() && !formData.interests.includes(interestInput.trim())) {
      setFormData({
        ...formData,
        interests: [...formData.interests, interestInput.trim()]
      });
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (interest) => {
    setFormData({
      ...formData,
      interests: formData.interests.filter(i => i !== interest)
    });
  };

  return (
    <div className="card mb-2">
      <h2 className="mb-2">Edit Profile</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Profession</label>
            <input
              type="text"
              className="form-input"
              value={formData.profession}
              onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea
            className="form-textarea"
            rows="3"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          />
        </div>

        <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Current Location</h3>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Country</label>
            <input
              type="text"
              className="form-input"
              value={formData.current_country}
              onChange={(e) => setFormData({ ...formData, current_country: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">City</label>
            <input
              type="text"
              className="form-input"
              value={formData.current_city}
              onChange={(e) => setFormData({ ...formData, current_city: e.target.value })}
            />
          </div>
        </div>

        <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Nepal Origin</h3>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">District</label>
            <input
              type="text"
              className="form-input"
              value={formData.nepal_origin_district}
              onChange={(e) => setFormData({ ...formData, nepal_origin_district: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Municipality</label>
            <input
              type="text"
              className="form-input"
              value={formData.nepal_origin_municipality}
              onChange={(e) => setFormData({ ...formData, nepal_origin_municipality: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Website</label>
          <input
            type="url"
            className="form-input"
            value={formData.website}
            onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            placeholder="https://example.com"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Avatar URL</label>
          <input
            type="url"
            className="form-input"
            value={formData.avatar_url}
            onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
            placeholder="https://example.com/avatar.jpg"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Interests</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              className="form-input"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
              placeholder="Add an interest"
            />
            <button
              type="button"
              onClick={handleAddInterest}
              className="btn btn-secondary"
            >
              Add
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {formData.interests.map((interest, index) => (
              <span
                key={index}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: 'var(--crimson)',
                  color: 'white',
                  borderRadius: 'var(--radius-xl)',
                  fontSize: '0.875rem'
                }}
              >
                {interest}
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(interest)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '1.125rem',
                    padding: 0
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
