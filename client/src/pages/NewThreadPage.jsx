import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const NewThreadPage = () => {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category_id: '',
    title: '',
    content: '',
    tags: []
  });
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCategories();
  }, [isAuthenticated, navigate]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/forum/categories');
      setCategories(response.data.categories);
      if (response.data.categories.length > 0) {
        setFormData(prev => ({ ...prev, category_id: response.data.categories[0].id }));
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories');
    }
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.category_id || !formData.title || !formData.content) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('/api/forum/threads', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      // Navigate to the forum category page
      navigate(`/forum/category/${formData.category_id}`);
    } catch (err) {
      console.error('Create thread error:', err);
      setError(err.response?.data?.error || 'Failed to create thread. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find(cat => cat.id === formData.category_id);

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <div className="mb-3">
          <h1>Create New Thread</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Start a new discussion in the community
          </p>
        </div>

        {error && (
          <div style={{
            padding: '1rem',
            background: 'rgba(220, 20, 60, 0.1)',
            border: '1px solid var(--crimson)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            color: 'var(--crimson)'
          }}>
            {error}
          </div>
        )}

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                required
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.icon && `${category.icon} `}{category.name}
                  </option>
                ))}
              </select>
              {selectedCategory && (
                <p style={{ 
                  fontSize: '0.875rem', 
                  color: 'var(--warm-gray)', 
                  marginTop: '0.5rem',
                  fontStyle: 'italic'
                }}>
                  {selectedCategory.description}
                </p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Thread Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter a descriptive title for your thread"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                maxLength={255}
              />
              <p style={{ 
                fontSize: '0.875rem', 
                color: 'var(--warm-gray)', 
                marginTop: '0.25rem',
                textAlign: 'right'
              }}>
                {formData.title.length}/255 characters
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Content *</label>
              <textarea
                className="form-textarea"
                placeholder="Write your post content here... Be detailed and clear to get the best responses."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                rows="12"
                style={{ minHeight: '300px' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tags (Optional)</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add a tag (e.g., visa-help, advice)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddTag(e);
                    }
                  }}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="btn btn-secondary"
                  style={{ whiteSpace: 'nowrap' }}
                >
                  Add Tag
                </button>
              </div>
              
              {formData.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                  {formData.tags.map(tag => (
                    <span
                      key={tag}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        background: 'var(--crimson)',
                        color: 'white',
                        borderRadius: 'var(--radius-xl)',
                        fontSize: '0.875rem',
                        fontWeight: 500
                      }}
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '1.125rem',
                          lineHeight: 1,
                          padding: 0
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <div style={{
                background: 'rgba(220, 20, 60, 0.05)',
                border: '1px solid rgba(220, 20, 60, 0.1)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem'
              }}>
                <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem', color: 'var(--nepal-blue-dark)' }}>
                  Community Guidelines
                </h4>
                <ul style={{ 
                  paddingLeft: '1.25rem', 
                  color: 'var(--warm-gray)', 
                  fontSize: '0.875rem',
                  margin: 0
                }}>
                  <li>Be respectful and kind to all community members</li>
                  <li>Keep discussions on-topic and relevant to the category</li>
                  <li>No spam, self-promotion, or advertising</li>
                  <li>Respect privacy - don't share personal information</li>
                  <li>Use appropriate language and avoid offensive content</li>
                </ul>
              </div>
            </div>

            <div className="flex gap-2 mt-3">
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                style={{ minWidth: '150px' }}
              >
                {loading ? 'Creating...' : 'Create Thread'}
              </button>
              <button 
                type="button" 
                onClick={() => navigate('/forum')} 
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Preview Section */}
        {formData.title && formData.content && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Preview</h3>
            <div className="thread-card">
              <div className="thread-header">
                <div>
                  <h3 className="thread-title">{formData.title}</h3>
                  <div className="thread-meta">
                    <span>{user?.username || 'You'}</span>
                    <span>•</span>
                    <span>Just now</span>
                    {selectedCategory && (
                      <>
                        <span>•</span>
                        <span 
                          className="category-badge"
                          style={{ background: selectedCategory.color || 'var(--crimson)' }}
                        >
                          {selectedCategory.name}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <p style={{ marginTop: '1rem', whiteSpace: 'pre-wrap' }}>
                {formData.content.substring(0, 300)}
                {formData.content.length > 300 && '...'}
              </p>
              {formData.tags.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  {formData.tags.map(tag => (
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
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewThreadPage;
