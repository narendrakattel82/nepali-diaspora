import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const MessagesPage = () => {
  const [conversations, setConversations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Initialize Socket.io
    socketRef.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      withCredentials: true
    });

    // Join user's personal room
    if (user?.id) {
      socketRef.current.emit('join-user-room', user.id);
    }

    // Listen for new messages
    socketRef.current.on('new-message', ({ message, fromUser }) => {
      fetchConversations();
      setUnreadCount(prev => prev + 1);
    });

    fetchConversations();
    fetchUnreadCount();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [isAuthenticated, navigate, user?.id]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get('/api/messages/conversations', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setConversations(response.data.conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get('/api/messages/unread-count', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await axios.get(`/api/messages/search-users?q=${query}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setSearchResults(response.data.users);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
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
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1>Messages</h1>
            <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
              {unreadCount > 0 && `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {/* Search Users */}
        <div className="card mb-2">
          <input
            type="text"
            className="form-input"
            placeholder="Search users to message..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
          
          {searchResults.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h4 style={{ marginBottom: '1rem' }}>Search Results</h4>
              {searchResults.map(searchUser => (
                <Link
                  key={searchUser.id}
                  to={`/messages/${searchUser.id}`}
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  style={{ textDecoration: 'none' }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1rem',
                    background: 'var(--off-white)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '0.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  className="conversation-item"
                  >
                    {searchUser.avatar_url ? (
                      <img 
                        src={searchUser.avatar_url} 
                        alt={searchUser.username}
                        style={{ width: '50px', height: '50px', borderRadius: '50%' }}
                      />
                    ) : (
                      <div style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '50%',
                        background: 'var(--crimson)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        fontWeight: 600
                      }}>
                        {searchUser.full_name?.[0] || searchUser.username[0]}
                      </div>
                    )}
                    <div>
                      <p style={{ margin: 0, fontWeight: 600 }}>{searchUser.full_name || searchUser.username}</p>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                        @{searchUser.username}
                        {searchUser.current_city && ` • ${searchUser.current_city}, ${searchUser.current_country}`}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Conversations List */}
        <h2 className="mb-2">Your Conversations</h2>

        {conversations.length === 0 ? (
          <div className="card text-center">
            <p style={{ color: 'var(--warm-gray)' }}>
              No messages yet. Search for someone to start a conversation!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {conversations.map(conversation => (
              <ConversationItem
                key={conversation.other_user_id}
                conversation={conversation}
                currentUserId={user?.id}
                formatTime={formatTime}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Conversation Item Component
const ConversationItem = ({ conversation, currentUserId, formatTime }) => {
  const isSent = conversation.sender_id === currentUserId;
  const hasUnread = conversation.unread_count > 0;

  return (
    <Link
      to={`/messages/${conversation.other_user_id}`}
      style={{ textDecoration: 'none' }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1rem',
        background: hasUnread ? 'rgba(220, 20, 60, 0.05)' : 'var(--pure-white)',
        borderRadius: 'var(--radius-md)',
        border: hasUnread ? '2px solid var(--crimson)' : '1px solid rgba(0, 0, 0, 0.1)',
        cursor: 'pointer',
        transition: 'all 0.3s ease'
      }}
      className="conversation-item"
      >
        <div style={{ position: 'relative' }}>
          {conversation.other_avatar ? (
            <img 
              src={conversation.other_avatar} 
              alt={conversation.other_username}
              style={{ width: '60px', height: '60px', borderRadius: '50%' }}
            />
          ) : (
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'var(--nepal-blue)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 600
            }}>
              {conversation.other_name?.[0] || conversation.other_username[0]}
            </div>
          )}
          {hasUnread && (
            <div style={{
              position: 'absolute',
              top: 0,
              right: 0,
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: 'var(--crimson)',
              color: 'white',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              border: '2px solid white'
            }}>
              {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="flex items-center justify-between mb-0.5">
            <p style={{ 
              margin: 0, 
              fontWeight: hasUnread ? 700 : 600,
              fontSize: '1.125rem'
            }}>
              {conversation.other_name || conversation.other_username}
            </p>
            <p style={{ 
              margin: 0, 
              fontSize: '0.875rem', 
              color: 'var(--warm-gray)',
              flexShrink: 0
            }}>
              {formatTime(conversation.created_at)}
            </p>
          </div>
          <p style={{ 
            margin: 0, 
            fontSize: '0.875rem', 
            color: 'var(--warm-gray)',
            fontWeight: hasUnread ? 600 : 400,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {isSent && 'You: '}
            {conversation.content}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default MessagesPage;
