import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const ConversationPage = () => {
  const { userId: otherUserId } = useParams();
  const [otherUser, setOtherUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageContent, setMessageContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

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
      if (message.sender_id === otherUserId) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
        
        // Mark as read
        markAsRead();
      }
    });

    // Listen for typing indicators
    socketRef.current.on('user-typing-dm', ({ username }) => {
      setIsTyping(true);
    });

    socketRef.current.on('user-stopped-typing-dm', () => {
      setIsTyping(false);
    });

    fetchMessages();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [isAuthenticated, navigate, user?.id, otherUserId]);

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`/api/messages/user/${otherUserId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setOtherUser(response.data.otherUser);
      setMessages(response.data.messages);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async () => {
    try {
      await axios.put(`/api/messages/user/${otherUserId}/read`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTyping = () => {
    if (!socketRef.current || !user) return;

    // Emit typing event
    socketRef.current.emit('typing-dm', {
      recipientId: otherUserId,
      username: user.username
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing after 2 seconds
    typingTimeoutRef.current = setTimeout(() => {
      if (socketRef.current) {
        socketRef.current.emit('stop-typing-dm', { recipientId: otherUserId });
      }
    }, 2000);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageContent.trim()) return;

    setSending(true);

    // Stop typing indicator
    if (socketRef.current) {
      socketRef.current.emit('stop-typing-dm', { recipientId: otherUserId });
    }

    try {
      const response = await axios.post('/api/messages', 
        { 
          recipientId: otherUserId,
          content: messageContent
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
      );
      
      setMessages(prev => [...prev, response.data.data]);
      setMessageContent('');
      scrollToBottom();
    } catch (error) {
      console.error('Send message error:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!otherUser) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="card text-center">
          <h2>User Not Found</h2>
          <Link to="/messages" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Messages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '3rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div className="card mb-2" style={{ 
          position: 'sticky', 
          top: '100px', 
          zIndex: 10,
          borderBottom: '2px solid var(--crimson)'
        }}>
          <div className="flex items-center justify-between">
            <Link to="/messages" style={{ color: 'var(--crimson)', textDecoration: 'none' }}>
              ← Back to Messages
            </Link>
            
            <div className="flex items-center gap-2">
              {otherUser.avatar_url ? (
                <img 
                  src={otherUser.avatar_url} 
                  alt={otherUser.username}
                  style={{ width: '50px', height: '50px', borderRadius: '50%' }}
                />
              ) : (
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'var(--nepal-blue)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  fontWeight: 600
                }}>
                  {otherUser.full_name?.[0] || otherUser.username[0]}
                </div>
              )}
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '1.125rem' }}>
                  {otherUser.full_name || otherUser.username}
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                  @{otherUser.username}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Container */}
        <div style={{
          background: 'var(--off-white)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.5rem',
          minHeight: '500px',
          maxHeight: '600px',
          overflowY: 'auto',
          marginBottom: '1rem'
        }}>
          {messages.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              color: 'var(--warm-gray)', 
              marginTop: '2rem' 
            }}>
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <>
              {messages.map(message => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isSent={message.sender_id === user?.id}
                  formatTime={formatTime}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}

          {/* Typing Indicator */}
          {isTyping && (
            <div style={{
              padding: '0.5rem 1rem',
              marginTop: '0.5rem'
            }}>
              <p style={{
                fontSize: '0.875rem',
                color: 'var(--warm-gray)',
                fontStyle: 'italic',
                margin: 0
              }}>
                {otherUser.full_name || otherUser.username} is typing
                <span className="typing-dots">
                  <span>.</span><span>.</span><span>.</span>
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="card">
          <form onSubmit={handleSendMessage}>
            <div className="flex gap-2">
              <textarea
                className="form-textarea"
                placeholder="Type your message..."
                value={messageContent}
                onChange={(e) => {
                  setMessageContent(e.target.value);
                  handleTyping();
                }}
                rows="3"
                style={{ flex: 1 }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={sending || !messageContent.trim()}
                style={{ 
                  alignSelf: 'flex-end',
                  minWidth: '100px'
                }}
              >
                {sending ? 'Sending...' : 'Send'}
              </button>
            </div>
            <p style={{ 
              fontSize: '0.75rem', 
              color: 'var(--warm-gray)', 
              marginTop: '0.5rem',
              marginBottom: 0
            }}>
              Press Enter to send, Shift + Enter for new line
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

// Message Bubble Component
const MessageBubble = ({ message, isSent, formatTime }) => {
  return (
    <div style={{
      display: 'flex',
      justifyContent: isSent ? 'flex-end' : 'flex-start',
      marginBottom: '1rem'
    }}>
      <div style={{
        maxWidth: '70%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: isSent ? 'flex-end' : 'flex-start'
      }}>
        <div style={{
          background: isSent ? 'var(--crimson)' : 'var(--pure-white)',
          color: isSent ? 'white' : 'var(--charcoal)',
          padding: '0.75rem 1rem',
          borderRadius: isSent 
            ? 'var(--radius-lg) var(--radius-lg) 0 var(--radius-lg)'
            : 'var(--radius-lg) var(--radius-lg) var(--radius-lg) 0',
          boxShadow: 'var(--shadow-sm)',
          wordWrap: 'break-word'
        }}>
          <p style={{ 
            margin: 0, 
            whiteSpace: 'pre-wrap',
            lineHeight: 1.5
          }}>
            {message.content}
          </p>
        </div>
        <p style={{
          fontSize: '0.75rem',
          color: 'var(--warm-gray)',
          margin: '0.25rem 0.5rem 0',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem'
        }}>
          {formatTime(message.created_at)}
          {isSent && message.is_read && (
            <span style={{ color: 'var(--nepal-blue)' }}>✓✓</span>
          )}
        </p>
      </div>
    </div>
  );
};

export default ConversationPage;
