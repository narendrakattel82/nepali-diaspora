import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const CategoryPage = () => {
  const { categoryId } = useParams();
  const [category, setCategory] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('hot');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategoryAndThreads();
  }, [categoryId, sort, page]);

  const fetchCategoryAndThreads = async () => {
    try {
      const [categoriesRes, threadsRes] = await Promise.all([
        axios.get('/api/forum/categories'),
        axios.get(`/api/forum/categories/${categoryId}/threads?sort=${sort}&page=${page}`)
      ]);

      const foundCategory = categoriesRes.data.categories.find(cat => cat.id === categoryId);
      setCategory(foundCategory);
      setThreads(threadsRes.data.threads);
      setTotalPages(threadsRes.data.totalPages);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container" style={{ marginTop: '4rem' }}>
        <div className="card text-center">
          <h2>Category Not Found</h2>
          <p style={{ color: 'var(--warm-gray)', marginTop: '1rem' }}>
            The category you're looking for doesn't exist.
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
              ← Back to Forum
            </Link>
          </div>

          {/* Category Header */}
          <div className="card mb-2" style={{ borderLeft: `4px solid ${category.color || 'var(--crimson)'}` }}>
            <div className="flex items-center justify-between">
              <div>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0 }}>
                  {category.icon && <span style={{ fontSize: '2rem' }}>{category.icon}</span>}
                  {category.name}
                </h1>
                <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem', marginBottom: 0 }}>
                  {category.description}
                </p>
              </div>
              {isAuthenticated && (
                <Link to="/forum/new-thread" className="btn btn-primary">
                  + New Thread
                </Link>
              )}
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex gap-1 mb-2" style={{ flexWrap: 'wrap' }}>
            {[
              { label: '🔥 Hot', value: 'hot' },
              { label: '🆕 New', value: 'new' },
              { label: '⬆️ Top', value: 'top' }
            ].map(option => (
              <button
                key={option.value}
                onClick={() => {
                  setSort(option.value);
                  setPage(1);
                }}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: sort === option.value ? 'var(--crimson)' : 'rgba(220, 20, 60, 0.1)',
                  color: sort === option.value ? 'white' : 'var(--charcoal)',
                  border: 'none'
                }}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Threads List */}
          <h2 className="mb-2">
            {threads.length} Thread{threads.length !== 1 ? 's' : ''}
          </h2>

          {threads.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: 'var(--warm-gray)' }}>
                No threads yet. {isAuthenticated && 'Be the first to start a discussion!'}
              </p>
              {isAuthenticated && (
                <Link to="/forum/new-thread" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Create First Thread
                </Link>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {threads.map(thread => (
                <ThreadCard key={thread.id} thread={thread} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-3">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
                style={{ opacity: page === 1 ? 0.5 : 1 }}
              >
                Previous
              </button>
              <span style={{ 
                display: 'flex', 
                alignItems: 'center', 
                padding: '0 1rem',
                color: 'var(--warm-gray)'
              }}>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-secondary"
                style={{ opacity: page === totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          )}
        </div>

        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Category Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {category.post_count || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Total Posts
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {threads.length}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Active Threads
                </p>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Popular Tags</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {['help', 'advice', 'discussion', 'question'].map(tag => (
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
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Guidelines</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--warm-gray)', fontSize: '0.875rem' }}>
              <li>Be respectful</li>
              <li>Stay on topic</li>
              <li>No spam</li>
              <li>Search before posting</li>
              <li>Report issues to moderators</li>
            </ul>
          </div>

          {!isAuthenticated && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">Join the Discussion</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '1rem' }}>
                Sign up to create threads and reply to discussions.
              </p>
              <Link to="/register" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                Sign Up
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// Thread Card Component
const ThreadCard = ({ thread }) => {
  const navigate = useNavigate();

  return (
    <div 
      className="thread-card"
      onClick={() => navigate(`/forum/thread/${thread.id}`)}
    >
      <div className="thread-header">
        <div style={{ flex: 1 }}>
          <h3 className="thread-title">{thread.title}</h3>
          <div className="thread-meta">
            <span>{thread.author_username}</span>
            <span>•</span>
            <span>{new Date(thread.created_at).toLocaleDateString()}</span>
            {thread.category_name && (
              <>
                <span>•</span>
                <span 
                  className="category-badge"
                  style={{ background: thread.category_color || 'var(--crimson)' }}
                >
                  {thread.category_name}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {thread.content && (
        <p style={{ marginTop: '0.75rem', color: 'var(--charcoal)' }}>
          {thread.content.substring(0, 200)}
          {thread.content.length > 200 && '...'}
        </p>
      )}

      {thread.tags && thread.tags.length > 0 && (
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          {thread.tags.slice(0, 5).map(tag => (
            <span
              key={tag}
              style={{
                padding: '0.25rem 0.75rem',
                background: 'rgba(220, 20, 60, 0.1)',
                color: 'var(--crimson)',
                borderRadius: 'var(--radius-xl)',
                fontSize: '0.75rem',
                fontWeight: 500
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="thread-stats">
        <div className="stat">
          <span>👁️</span>
          <span>{thread.view_count || 0} views</span>
        </div>
        <div className="stat">
          <span>💬</span>
          <span>{thread.reply_count || 0} replies</span>
        </div>
        <div className="stat">
          <span>⬆️</span>
          <span>{thread.upvote_count || 0}</span>
        </div>
        {thread.downvote_count > 0 && (
          <div className="stat">
            <span>⬇️</span>
            <span>{thread.downvote_count}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;
