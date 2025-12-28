import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const ThreadDetailPage = () => {
  const { threadId } = useParams();
  const [thread, setThread] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [replyToPost, setReplyToPost] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [usersTyping, setUsersTyping] = useState([]);
  const [showNewPostNotification, setShowNewPostNotification] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize Socket.io connection
  useEffect(() => {
    // Connect to Socket.io server
    socketRef.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      withCredentials: true
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    if (!socketRef.current || !threadId) return;

    const socket = socketRef.current;

    // Join the thread room
    socket.emit('join-thread', threadId);

    // Listen for new posts
    socket.on('new-post', ({ post, threadId: postThreadId }) => {
      if (postThreadId === threadId) {
        // Add the new post and reorganize the hierarchy
        setPosts(prevPosts => {
          // Flatten all posts including nested ones
          const flattenPosts = (posts) => {
            let flat = [];
            posts.forEach(p => {
              flat.push(p);
              if (p.children && p.children.length > 0) {
                flat = flat.concat(flattenPosts(p.children));
              }
            });
            return flat;
          };

          const allPosts = flattenPosts(prevPosts);
          allPosts.push(post);
          
          // Reorganize into hierarchy
          return organizePosts(allPosts);
        });

        setThread(prev => prev ? { ...prev, reply_count: (prev.reply_count || 0) + 1 } : null);
        
        // Show notification if post is from another user
        if (post.author_id !== user?.id) {
          setShowNewPostNotification(true);
          setTimeout(() => setShowNewPostNotification(false), 5000);
        }
      }
    });

    // Listen for vote updates
    socket.on('vote-update', ({ targetType, targetId, upvoteCount, downvoteCount }) => {
      if (targetType === 'thread' && targetId === threadId) {
        setThread(prev => prev ? {
          ...prev,
          upvote_count: upvoteCount,
          downvote_count: downvoteCount
        } : null);
      } else if (targetType === 'post') {
        setPosts(prevPosts => {
          const updatePostInTree = (posts) => {
            return posts.map(post => {
              if (post.id === targetId) {
                return { ...post, upvote_count: upvoteCount, downvote_count: downvoteCount };
              }
              if (post.children && post.children.length > 0) {
                return { ...post, children: updatePostInTree(post.children) };
              }
              return post;
            });
          };
          return updatePostInTree(prevPosts);
        });
      }
    });

    // Listen for typing indicators
    socket.on('user-typing', ({ username }) => {
      setUsersTyping(prev => {
        if (!prev.includes(username)) {
          return [...prev, username];
        }
        return prev;
      });
    });

    socket.on('user-stopped-typing', () => {
      setUsersTyping([]);
    });

    // Cleanup
    return () => {
      socket.emit('leave-thread', threadId);
      socket.off('new-post');
      socket.off('vote-update');
      socket.off('user-typing');
      socket.off('user-stopped-typing');
    };
  }, [threadId, user?.id]);

  useEffect(() => {
    fetchThreadAndPosts();
  }, [threadId]);

  const fetchThreadAndPosts = async () => {
    try {
      const response = await axios.get(`/api/forum/threads/${threadId}`);
      setThread(response.data.thread);
      
      // Organize posts into hierarchical structure
      const allPosts = response.data.posts;
      const organized = organizePosts(allPosts);
      setPosts(organized);
    } catch (error) {
      console.error('Error fetching thread:', error);
    } finally {
      setLoading(false);
    }
  };

  // Organize posts into hierarchical structure
  const organizePosts = (posts) => {
    const postMap = {};
    const rootPosts = [];

    // First pass: create a map of all posts
    posts.forEach(post => {
      postMap[post.id] = { ...post, children: [] };
    });

    // Second pass: organize into hierarchy
    posts.forEach(post => {
      if (post.parent_post_id && postMap[post.parent_post_id]) {
        // This is a reply to another post
        postMap[post.parent_post_id].children.push(postMap[post.id]);
      } else {
        // This is a top-level reply to the thread
        rootPosts.push(postMap[post.id]);
      }
    });

    return rootPosts;
  };

  // Count total replies including nested
  const countTotalReplies = (posts) => {
    let count = 0;
    posts.forEach(post => {
      count++; // Count this post
      if (post.children && post.children.length > 0) {
        count += countTotalReplies(post.children); // Count nested replies
      }
    });
    return count;
  };

  const handleVote = async (targetType, targetId, voteType) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/forum/vote', 
        { targetType, targetId, voteType },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
      );
      // Real-time update will be handled by Socket.io event
    } catch (error) {
      console.error('Vote error:', error);
    }
  };

  const handleTyping = () => {
    if (!socketRef.current || !user) return;

    // Emit typing event
    socketRef.current.emit('typing', {
      threadId,
      username: user.username
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      if (socketRef.current) {
        socketRef.current.emit('stop-typing', { threadId });
      }
    }, 3000);
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    setSubmitting(true);
    
    // Stop typing indicator
    if (socketRef.current) {
      socketRef.current.emit('stop-typing', { threadId });
    }

    try {
      await axios.post(`/api/forum/threads/${threadId}/posts`, 
        { 
          content: replyContent,
          parent_post_id: replyToPost?.id || null
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }}
      );
      
      setReplyContent('');
      setReplyToPost(null);
      // Don't refetch - Socket.io will push the update
    } catch (error) {
      console.error('Submit reply error:', error);
      alert('Failed to post reply');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="card text-center">
          <h2>Thread Not Found</h2>
          <p style={{ color: 'var(--warm-gray)', marginTop: '1rem' }}>
            The thread you're looking for doesn't exist.
          </p>
          <Link to="/forum" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Forum
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="layout-sidebar">
        <div>
          {/* Breadcrumb */}
          <div style={{ marginBottom: '1.5rem' }}>
            <Link to="/forum" style={{ color: 'var(--crimson)', textDecoration: 'none' }}>
              Forum
            </Link>
            <span style={{ margin: '0 0.5rem', color: 'var(--warm-gray)' }}>›</span>
            <Link 
              to={`/forum/category/${thread.category_id}`} 
              style={{ color: 'var(--crimson)', textDecoration: 'none' }}
            >
              {thread.category_name}
            </Link>
          </div>

          {/* Thread Header */}
          <div className="card mb-2" style={{ borderLeft: `4px solid ${thread.category_color || 'var(--crimson)'}` }}>
            <div>
              <h1 style={{ marginBottom: '1rem' }}>{thread.title}</h1>
              
              <div className="flex items-center gap-2" style={{ flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div className="flex items-center gap-2">
                  {thread.author_avatar && (
                    <img 
                      src={thread.author_avatar} 
                      alt={thread.author_username}
                      style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                    />
                  )}
                  <div>
                    <p style={{ margin: 0, fontWeight: 600 }}>{thread.author_name || thread.author_username}</p>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                      {new Date(thread.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <span 
                  className="category-badge"
                  style={{ background: thread.category_color || 'var(--crimson)', marginLeft: 'auto' }}
                >
                  {thread.category_name}
                </span>
              </div>

              <div style={{ 
                padding: '1.5rem', 
                background: 'var(--off-white)', 
                borderRadius: 'var(--radius-md)',
                marginBottom: '1rem'
              }}>
                <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{thread.content}</p>
              </div>

              {thread.tags && thread.tags.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  {thread.tags.map(tag => (
                    <span
                      key={tag}
                      style={{
                        padding: '0.25rem 0.75rem',
                        background: 'rgba(220, 20, 60, 0.1)',
                        color: 'var(--crimson)',
                        borderRadius: 'var(--radius-xl)',
                        fontSize: '0.875rem',
                        fontWeight: 500
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Vote Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleVote('thread', thread.id, 'upvote')}
                  className="btn"
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.875rem',
                    background: 'var(--emerald)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                  disabled={!isAuthenticated}
                >
                  ⬆️ Upvote ({thread.upvote_count || 0})
                </button>
                <button
                  onClick={() => handleVote('thread', thread.id, 'downvote')}
                  className="btn"
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.875rem',
                    background: 'var(--warm-gray)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                  disabled={!isAuthenticated}
                >
                  ⬇️ Downvote ({thread.downvote_count || 0})
                </button>
                <span style={{ fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                  👁️ {thread.view_count || 0} views
                </span>
              </div>
            </div>
          </div>

          {/* Replies */}
          <h2 className="mb-2">
            {countTotalReplies(posts)} {countTotalReplies(posts) === 1 ? 'Reply' : 'Replies'}
          </h2>

          {posts.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: 'var(--warm-gray)' }}>
                No replies yet. {isAuthenticated && 'Be the first to reply!'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {posts.map(post => (
                <PostThread
                  key={post.id}
                  post={post}
                  onVote={handleVote}
                  onReply={(post) => {
                    setReplyToPost(post);
                    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                  }}
                  isAuthenticated={isAuthenticated}
                  depth={0}
                />
              ))}
            </div>
          )}

          {/* New Post Notification */}
          {showNewPostNotification && (
            <div style={{
              position: 'fixed',
              top: '100px',
              right: '20px',
              background: 'var(--emerald)',
              color: 'white',
              padding: '1rem 1.5rem',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 1000,
              animation: 'slideIn 0.3s ease'
            }}>
              <div className="flex items-center gap-2">
                <span style={{ fontSize: '1.25rem' }}>💬</span>
                <span>New reply posted!</span>
              </div>
            </div>
          )}

          {/* Reply Form */}
          {isAuthenticated ? (
            <div className="card mt-3">
              <h3 className="mb-2">
                {replyToPost ? `Replying to ${replyToPost.author_name || replyToPost.author_username}` : 'Post a Reply'}
              </h3>
              
              {replyToPost && (
                <div style={{
                  padding: '1rem',
                  background: 'rgba(220, 20, 60, 0.05)',
                  borderLeft: '3px solid var(--crimson)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem'
                }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '0.5rem' }}>
                    Original post by {replyToPost.author_name || replyToPost.author_username}:
                  </p>
                  <p style={{ margin: 0 }}>
                    {replyToPost.content.substring(0, 100)}
                    {replyToPost.content.length > 100 && '...'}
                  </p>
                  <button
                    onClick={() => setReplyToPost(null)}
                    style={{
                      marginTop: '0.5rem',
                      background: 'none',
                      border: 'none',
                      color: 'var(--crimson)',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      padding: 0
                    }}
                  >
                    Cancel reply
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmitReply}>
                <textarea
                  className="form-textarea"
                  placeholder="Write your reply..."
                  value={replyContent}
                  onChange={(e) => {
                    setReplyContent(e.target.value);
                    handleTyping();
                  }}
                  required
                  rows="6"
                />
                
                {/* Typing Indicator */}
                {usersTyping.length > 0 && (
                  <p style={{
                    fontSize: '0.875rem',
                    color: 'var(--warm-gray)',
                    fontStyle: 'italic',
                    marginTop: '0.5rem',
                    marginBottom: '0.5rem'
                  }}>
                    {usersTyping.join(', ')} {usersTyping.length === 1 ? 'is' : 'are'} typing
                    <span className="typing-dots">
                      <span>.</span><span>.</span><span>.</span>
                    </span>
                  </p>
                )}
                
                <div className="flex gap-2 mt-2">
                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    disabled={submitting || !replyContent.trim()}
                  >
                    {submitting ? 'Posting...' : 'Post Reply'}
                  </button>
                  {replyToPost && (
                    <button 
                      type="button" 
                      onClick={() => setReplyToPost(null)}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          ) : (
            <div className="card mt-3 text-center">
              <p style={{ color: 'var(--warm-gray)', marginBottom: '1rem' }}>
                Please log in to reply to this thread.
              </p>
              <Link to="/login" className="btn btn-primary">
                Log In
              </Link>
            </div>
          )}
        </div>

        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Thread Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {thread.reply_count || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Replies
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {thread.view_count || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Views
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--emerald)', margin: 0 }}>
                  {thread.upvote_count || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Upvotes
                </p>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Author</h3>
            <div className="flex items-center gap-2">
              {thread.author_avatar && (
                <img 
                  src={thread.author_avatar} 
                  alt={thread.author_username}
                  style={{ width: '50px', height: '50px', borderRadius: '50%' }}
                />
              )}
              <div>
                <p style={{ margin: 0, fontWeight: 600 }}>{thread.author_name || thread.author_username}</p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                  @{thread.author_username}
                </p>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Actions</h3>
            <button 
              className="btn btn-secondary" 
              style={{ width: '100%', marginBottom: '0.5rem' }}
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
            >
              Jump to Reply
            </button>
            <button 
              className="btn btn-secondary" 
              style={{ width: '100%' }}
              onClick={() => window.navigator.share?.({ 
                title: thread.title, 
                url: window.location.href 
              })}
            >
              Share Thread
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

// Post Thread Component - Renders post with nested children
const PostThread = ({ post, onVote, onReply, isAuthenticated, depth = 0 }) => {
  const maxDepth = 5; // Maximum nesting level
  const indentSize = depth > 0 ? 24 : 0; // 24px indent per level
  const showNestingLine = depth > 0;

  return (
    <div style={{ position: 'relative' }}>
      {/* Nesting indicator line */}
      {showNestingLine && (
        <div style={{
          position: 'absolute',
          left: '-12px',
          top: 0,
          bottom: 0,
          width: '2px',
          background: 'linear-gradient(to bottom, var(--crimson), transparent)',
          opacity: 0.3
        }} />
      )}

      <div style={{ marginLeft: `${indentSize}px` }}>
        <PostCard
          post={post}
          onVote={onVote}
          onReply={onReply}
          isAuthenticated={isAuthenticated}
          depth={depth}
        />

        {/* Render nested children */}
        {post.children && post.children.length > 0 && (
          <div style={{ 
            marginTop: '1rem',
            paddingLeft: depth < maxDepth ? '12px' : '0',
            borderLeft: depth < maxDepth ? '2px solid rgba(220, 20, 60, 0.1)' : 'none'
          }}>
            {post.children.map(childPost => (
              <PostThread
                key={childPost.id}
                post={childPost}
                onVote={onVote}
                onReply={onReply}
                isAuthenticated={isAuthenticated}
                depth={Math.min(depth + 1, maxDepth)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Post Card Component
const PostCard = ({ post, onVote, onReply, isAuthenticated, depth = 0 }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const hasChildren = post.children && post.children.length > 0;

  return (
    <div 
      className="card" 
      style={{ 
        marginBottom: '1rem',
        background: depth > 0 ? 'var(--off-white)' : 'var(--pure-white)',
        borderLeft: depth > 0 ? '3px solid var(--crimson)' : 'none'
      }}
    >
      <div className="flex items-start gap-2">
        {post.author_avatar && (
          <img 
            src={post.author_avatar} 
            alt={post.author_username}
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%', 
              flexShrink: 0,
              opacity: depth > 2 ? 0.8 : 1
            }}
          />
        )}
        <div style={{ flex: 1 }}>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: depth > 0 ? '0.9rem' : '1rem' }}>
                  {post.author_name || post.author_username}
                  {post.author_verified && (
                    <span style={{ marginLeft: '0.5rem', color: 'var(--emerald)' }}>✓</span>
                  )}
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
                  {new Date(post.created_at).toLocaleString()}
                  {post.is_edited && ' (edited)'}
                </p>
              </div>
              
              {/* Collapse/Expand button for posts with children */}
              {hasChildren && (
                <button
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  style={{
                    background: 'none',
                    border: '1px solid rgba(220, 20, 60, 0.3)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.75rem',
                    color: 'var(--crimson)',
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                >
                  {isCollapsed ? `[+] ${post.children.length} ${post.children.length === 1 ? 'reply' : 'replies'}` : '[-]'}
                </button>
              )}
            </div>
            
            {post.is_solution && (
              <span style={{
                padding: '0.25rem 0.75rem',
                background: 'var(--emerald)',
                color: 'white',
                borderRadius: 'var(--radius-xl)',
                fontSize: '0.75rem',
                fontWeight: 600
              }}>
                ✓ SOLUTION
              </span>
            )}
          </div>

          {!isCollapsed && (
            <>
              <p style={{ 
                marginTop: '1rem', 
                whiteSpace: 'pre-wrap',
                fontSize: depth > 0 ? '0.9rem' : '1rem'
              }}>
                {post.content}
              </p>

              <div className="flex items-center gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                <button
                  onClick={() => onVote('post', post.id, 'upvote')}
                  className="btn"
                  style={{
                    padding: '0.25rem 0.75rem',
                    fontSize: '0.875rem',
                    background: 'transparent',
                    color: 'var(--emerald)',
                    border: '1px solid var(--emerald)'
                  }}
                  disabled={!isAuthenticated}
                >
                  ⬆️ {post.upvote_count || 0}
                </button>
                <button
                  onClick={() => onVote('post', post.id, 'downvote')}
                  className="btn"
                  style={{
                    padding: '0.25rem 0.75rem',
                    fontSize: '0.875rem',
                    background: 'transparent',
                    color: 'var(--warm-gray)',
                    border: '1px solid var(--warm-gray)'
                  }}
                  disabled={!isAuthenticated}
                >
                  ⬇️ {post.downvote_count || 0}
                </button>
                <button
                  onClick={() => onReply(post)}
                  className="btn"
                  style={{
                    padding: '0.25rem 0.75rem',
                    fontSize: '0.875rem',
                    background: 'transparent',
                    color: 'var(--nepal-blue)',
                    border: '1px solid var(--nepal-blue)'
                  }}
                  disabled={!isAuthenticated}
                >
                  💬 Reply
                </button>
                
                {/* Show depth indicator for deep nesting */}
                {depth > 0 && (
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--warm-gray)',
                    fontStyle: 'italic'
                  }}>
                    Level {depth}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ThreadDetailPage;
