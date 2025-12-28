import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ForumPage = () => {
  const [categories, setCategories] = useState([]);
  const [recentThreads, setRecentThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes] = await Promise.all([
        axios.get('/api/forum/categories')
      ]);
      setCategories(categoriesRes.data.categories);
    } catch (error) {
      console.error('Error fetching forum data:', error);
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

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1>Community Forums</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Connect, discuss, and share with Nepalis worldwide
          </p>
        </div>
        <Link to="/forum/new-thread" className="btn btn-primary">
          + New Thread
        </Link>
      </div>

      <div className="layout-sidebar">
        <div>
          <h2 className="mb-2">Forum Categories</h2>
          
          {categories.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: 'var(--warm-gray)' }}>
                No categories yet. Check back soon!
              </p>
            </div>
          ) : (
            <div className="grid">
              {categories.map(category => (
                <Link
                  key={category.id}
                  to={`/forum/category/${category.id}`}
                  className="card"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {category.icon && <span style={{ fontSize: '1.5rem' }}>{category.icon}</span>}
                    <h3 style={{ margin: 0 }}>{category.name}</h3>
                    <span
                      className="category-badge"
                      style={{ background: category.color || 'var(--crimson)', marginLeft: 'auto' }}
                    >
                      {category.post_count || 0} posts
                    </span>
                  </div>
                  <p style={{ color: 'var(--warm-gray)', margin: 0 }}>
                    {category.description}
                  </p>
                </Link>
              ))}
            </div>
          )}

          
          
        </div>

        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Quick Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  10,247
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Total Members
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  52,891
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Total Posts
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  1,432
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Active Today
                </p>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Popular Tags</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {['visa-help', 'remittance', 'job-search', 'dashain', 'cultural-advice', 'housing'].map(tag => (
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
            <h3 className="sidebar-title">Community Guidelines</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--warm-gray)', fontSize: '0.875rem' }}>
              <li>Be respectful and kind</li>
              <li>No spam or self-promotion</li>
              <li>Keep discussions on-topic</li>
              <li>Respect privacy</li>
              <li>Report inappropriate content</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ForumPage;
