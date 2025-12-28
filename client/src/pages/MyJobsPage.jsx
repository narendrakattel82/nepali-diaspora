import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MyJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, filled, expired
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchMyJobs();
  }, [isAuthenticated, filter]);

  const fetchMyJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') {
        params.append('status', filter);
      }

      const response = await axios.get(`/api/jobs-my-listings?${params}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setJobs(response.data.jobs);
    } catch (error) {
      console.error('Error fetching my jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;

    try {
      await axios.delete(`/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchMyJobs();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete job posting');
    }
  };

  const handleMarkAsFilled = async (jobId) => {
    try {
      await axios.post(`/api/jobs/${jobId}/filled`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchMyJobs();
    } catch (error) {
      console.error('Mark as filled error:', error);
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setShowEditModal(true);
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
          <h1>My Job Postings</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Manage your job postings
          </p>
        </div>
        <Link to="/jobs" className="btn btn-primary">
          + Post New Job
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="card mb-2">
        <div className="flex gap-2" style={{ borderBottom: '2px solid var(--off-white)' }}>
          {['all', 'active', 'filled', 'expired'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'none',
                border: 'none',
                borderBottom: filter === status ? '3px solid var(--crimson)' : '3px solid transparent',
                color: filter === status ? 'var(--crimson)' : 'var(--warm-gray)',
                fontWeight: filter === status ? 600 : 400,
                cursor: 'pointer',
                fontSize: '1rem',
                textTransform: 'capitalize',
                transition: 'all 0.3s ease'
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Grid */}
      {jobs.length === 0 ? (
        <div className="card text-center">
          <p style={{ color: 'var(--warm-gray)' }}>
            {filter === 'all' 
              ? "You haven't posted any jobs yet."
              : `No ${filter} job postings found.`
            }
          </p>
          <Link to="/jobs" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Post Your First Job
          </Link>
        </div>
      ) : (
        <div className="grid grid-3">
          {jobs.map(job => (
            <MyJobCard
              key={job.id}
              job={job}
              onDelete={handleDelete}
              onMarkAsFilled={handleMarkAsFilled}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* Edit Job Modal */}
      {showEditModal && editingJob && (
        <EditJobModal
          job={editingJob}
          onClose={() => {
            setShowEditModal(false);
            setEditingJob(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setEditingJob(null);
            fetchMyJobs();
          }}
        />
      )}
    </div>
  );
};

// My Job Card Component
const MyJobCard = ({ job, onDelete, onMarkAsFilled, onEdit }) => {
  const getStatusBadge = (status) => {
    const styles = {
      active: { background: 'var(--emerald)', color: 'white' },
      filled: { background: 'var(--warm-gray)', color: 'white' },
      expired: { background: 'var(--crimson)', color: 'white' }
    };

    return (
      <span
        style={{
          ...styles[status],
          padding: '0.25rem 0.75rem',
          borderRadius: 'var(--radius-xl)',
          fontSize: '0.75rem',
          fontWeight: 600,
          textTransform: 'uppercase'
        }}
      >
        {status}
      </span>
    );
  };

  const getJobTypeBadge = (type) => {
    const colors = {
      'full-time': 'var(--nepal-blue)',
      'part-time': 'var(--emerald)',
      'contract': 'var(--saffron)',
      'internship': 'var(--gold)'
    };

    return (
      <span
        style={{
          padding: '0.25rem 0.75rem',
          borderRadius: 'var(--radius-xl)',
          fontSize: '0.75rem',
          fontWeight: 600,
          background: colors[type] || 'var(--nepal-blue)',
          color: 'white'
        }}
      >
        {type}
      </span>
    );
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-1">
        <h3 style={{ margin: 0, flex: 1 }}>{job.title}</h3>
        {getStatusBadge(job.status)}
      </div>

      <p style={{ fontWeight: 600, color: 'var(--charcoal)', marginTop: '0.5rem' }}>
        {job.company}
      </p>

      <div className="flex items-center gap-2 mb-2" style={{ flexWrap: 'wrap' }}>
        {getJobTypeBadge(job.job_type)}
        {job.is_remote && (
          <span style={{
            padding: '0.25rem 0.75rem',
            background: 'rgba(220, 20, 60, 0.1)',
            color: 'var(--crimson)',
            borderRadius: 'var(--radius-xl)',
            fontSize: '0.75rem',
            fontWeight: 600
          }}>
            🌍 Remote
          </span>
        )}
      </div>

      <div style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '0.5rem' }}>
        <p style={{ margin: 0 }}>📍 {job.city}, {job.country}</p>
        {job.salary_range && (
          <p style={{ margin: 0 }}>💰 {job.salary_range}</p>
        )}
      </div>

      <p style={{ marginTop: '0.75rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
        {job.description?.substring(0, 120)}
        {job.description?.length > 120 && '...'}
      </p>

      <div style={{ borderTop: '1px solid rgba(0, 0, 0, 0.1)', paddingTop: '1rem' }}>
        <div className="flex items-center justify-between" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--warm-gray)' }}>
            <span>👁️ {job.view_count || 0} views</span>
            <span>📅 {new Date(job.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
          <button
            onClick={() => onEdit(job)}
            className="btn"
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              background: 'var(--nepal-blue)',
              color: 'white',
              flex: 1
            }}
          >
            ✏️ Edit
          </button>
          {job.status === 'active' && (
            <button
              onClick={() => onMarkAsFilled(job.id)}
              className="btn"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.875rem',
                background: 'var(--emerald)',
                color: 'white',
                flex: 1
              }}
            >
              ✓ Filled
            </button>
          )}
          <button
            onClick={() => onDelete(job.id)}
            className="btn"
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              background: 'var(--crimson)',
              color: 'white',
              flex: 1
            }}
          >
            🗑️ Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// Edit Job Modal Component (same as in JobsPage)
const EditJobModal = ({ job, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: job.title || '',
    company: job.company || '',
    description: job.description || '',
    job_type: job.job_type || 'full-time',
    location: job.location || '',
    country: job.country || '',
    city: job.city || '',
    is_remote: job.is_remote || false,
    salary_range: job.salary_range || '',
    requirements: job.requirements || '',
    application_url: job.application_url || '',
    contact_email: job.contact_email || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put(`/api/jobs/${job.id}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      onSuccess();
    } catch (error) {
      console.error('Update job error:', error);
      alert('Failed to update job posting');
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
        style={{ maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-2">Edit Job Posting</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company *</label>
            <input
              type="text"
              className="form-input"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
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
              rows="5"
            />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Job Type *</label>
              <select
                className="form-select"
                value={formData.job_type}
                onChange={(e) => setFormData({ ...formData, job_type: e.target.value })}
                required
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Salary Range</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g., $50,000 - $70,000"
                value={formData.salary_range}
                onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Country</label>
              <input
                type="text"
                className="form-input"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="flex items-center gap-2" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={formData.is_remote}
                onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
              />
              <span>Remote Position</span>
            </label>
          </div>

          <div className="form-group">
            <label className="form-label">Requirements</label>
            <textarea
              className="form-textarea"
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Application URL</label>
            <input
              type="url"
              className="form-input"
              value={formData.application_url}
              onChange={(e) => setFormData({ ...formData, application_url: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contact Email</label>
            <input
              type="email"
              className="form-input"
              value={formData.contact_email}
              onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
            />
          </div>

          <div className="flex gap-2 mt-2">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Job'}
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

export default MyJobsPage;
