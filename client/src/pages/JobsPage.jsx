import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    job_type: '',
    search: '',
    country: '',
    city: '',
    is_remote: false,
    company: ''
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const params = new URLSearchParams();
      Object.keys(filter).forEach(key => {
        if (filter[key]) params.append(key, filter[key]);
      });

      const [jobsRes, statsRes, featuredRes] = await Promise.all([
        axios.get(`/api/jobs?${params}`),
        axios.get('/api/jobs/stats'),
        axios.get('/api/jobs/featured')
      ]);

      setJobs(jobsRes.data.jobs);
      setStats(statsRes.data);
      setFeaturedJobs(featuredRes.data.jobs);
    } catch (error) {
      console.error('Error fetching jobs data:', error);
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
      fetchData();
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
      fetchData();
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
          <h1>Job Board</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Find opportunities in host countries and Nepal. Network with professionals worldwide.
          </p>
        </div>
        {isAuthenticated && (
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            + Post a Job
          </button>
        )}
      </div>

      <div className="layout-sidebar">
        <div>
          {/* Filters */}
          <div className="card mb-2">
            <div className="grid grid-2 gap-2">
              <input
                type="text"
                className="form-input"
                placeholder="Search jobs..."
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
              />

              <select
                className="form-select"
                value={filter.job_type}
                onChange={(e) => setFilter({ ...filter, job_type: e.target.value })}
              >
                <option value="">All Job Types</option>
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>

              <input
                type="text"
                className="form-input"
                placeholder="Country"
                value={filter.country}
                onChange={(e) => setFilter({ ...filter, country: e.target.value })}
              />

              <input
                type="text"
                className="form-input"
                placeholder="City"
                value={filter.city}
                onChange={(e) => setFilter({ ...filter, city: e.target.value })}
              />

              <input
                type="text"
                className="form-input"
                placeholder="Company"
                value={filter.company}
                onChange={(e) => setFilter({ ...filter, company: e.target.value })}
              />

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={filter.is_remote}
                  onChange={(e) => setFilter({ ...filter, is_remote: e.target.checked })}
                />
                Remote jobs only
              </label>
            </div>
          </div>

          {/* Job Type Quick Filters */}
          <div className="flex gap-1 mb-2" style={{ flexWrap: 'wrap' }}>
            {[
              { label: 'All Jobs', value: '' },
              { label: '💼 Full-Time', value: 'full-time' },
              { label: '⏰ Part-Time', value: 'part-time' },
              { label: '📄 Contract', value: 'contract' },
              { label: '🎓 Internship', value: 'internship' }
            ].map(type => (
              <button
                key={type.value}
                onClick={() => setFilter({ ...filter, job_type: type.value })}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: filter.job_type === type.value ? 'var(--crimson)' : 'rgba(220, 20, 60, 0.1)',
                  color: filter.job_type === type.value ? 'white' : 'var(--charcoal)',
                  border: 'none'
                }}
              >
                {type.label}
              </button>
            ))}
          </div>

          {/* Featured Jobs */}
          {featuredJobs.length > 0 && !filter.search && !filter.job_type && (
            <>
              <h2 className="mb-2">Featured Opportunities</h2>
              <div className="grid mb-3">
                {featuredJobs.slice(0, 3).map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    currentUserId={user?.id}
                    onDelete={handleDelete}
                    onMarkAsFilled={handleMarkAsFilled}
                    onEdit={handleEdit}
                    featured
                  />
                ))}
              </div>
            </>
          )}

          {/* All Jobs */}
          <h2 className="mb-2">All Job Postings</h2>
          {jobs.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: 'var(--warm-gray)' }}>
                No jobs found. {isAuthenticated && 'Be the first to post!'}
              </p>
            </div>
          ) : (
            <div className="grid">
              {jobs.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  currentUserId={user?.id}
                  onDelete={handleDelete}
                  onMarkAsFilled={handleMarkAsFilled}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Job Board Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {stats.activeJobs || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Active Jobs
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {stats.remoteJobs || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Remote Positions
                </p>
              </div>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {stats.totalViews || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Total Views
                </p>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Job Types</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {stats.jobTypeCounts?.map(type => (
                <button
                  key={type.job_type}
                  onClick={() => setFilter({ ...filter, job_type: type.job_type })}
                  style={{
                    padding: '0.5rem',
                    background: 'rgba(220, 20, 60, 0.05)',
                    border: '1px solid rgba(220, 20, 60, 0.1)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.875rem'
                  }}
                >
                  <span style={{ textTransform: 'capitalize' }}>{type.job_type}</span>
                  <span style={{ color: 'var(--warm-gray)' }}>{type.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Top Countries</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {stats.topCountries?.map(country => (
                <button
                  key={country.country}
                  onClick={() => setFilter({ ...filter, country: country.country })}
                  style={{
                    padding: '0.5rem',
                    background: 'rgba(220, 20, 60, 0.05)',
                    border: '1px solid rgba(220, 20, 60, 0.1)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.875rem'
                  }}
                >
                  <span>{country.country}</span>
                  <span style={{ color: 'var(--warm-gray)' }}>{country.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Career Resources</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--warm-gray)', fontSize: '0.875rem' }}>
              <li>Resume writing tips</li>
              <li>Interview preparation</li>
              <li>Visa sponsorship info</li>
              <li>Salary negotiation guide</li>
              <li>Professional networking</li>
            </ul>
          </div>

          {isAuthenticated && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">Your Postings</h3>
              <Link 
                to={`/jobs/my-postings`}
                className="btn btn-secondary"
                style={{ width: '100%', textAlign: 'center' }}
              >
                View My Jobs
              </Link>
            </div>
          )}
        </aside>
      </div>

      {/* Create Job Modal */}
      {showCreateModal && (
        <CreateJobModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchData();
          }}
        />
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
            fetchData();
          }}
        />
      )}
    </div>
  );
};

// Job Card Component
const JobCard = ({ job, currentUserId, onDelete, onMarkAsFilled, onEdit, featured = false }) => {
  const isOwner = currentUserId === job.poster_id;

  const jobTypeColors = {
    'full-time': 'var(--emerald)',
    'part-time': 'var(--gold)',
    'contract': 'var(--nepal-blue)',
    'internship': 'var(--saffron)'
  };

  return (
    <div 
      className="card" 
      style={{ 
        borderLeft: featured ? '4px solid var(--gold)' : '4px solid var(--crimson)',
        position: 'relative'
      }}
    >
      {featured && (
        <div
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'var(--gold)',
            color: 'white',
            padding: '0.25rem 0.75rem',
            borderRadius: 'var(--radius-xl)',
            fontSize: '0.75rem',
            fontWeight: 600
          }}
        >
          ⭐ FEATURED
        </div>
      )}

      <div className="flex items-center justify-between mb-1">
        <h3 style={{ margin: 0 }}>{job.title}</h3>
        <span
          className="category-badge"
          style={{ background: jobTypeColors[job.job_type] || 'var(--crimson)' }}
        >
          {job.job_type}
        </span>
      </div>

      {job.company && (
        <p style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--nepal-blue)', margin: '0.5rem 0' }}>
          {job.company}
        </p>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', margin: '0.75rem 0', fontSize: '0.875rem' }}>
        {job.is_remote ? (
          <span style={{ color: 'var(--emerald)' }}>
            💻 Remote
          </span>
        ) : (
          <span style={{ color: 'var(--warm-gray)' }}>
            📍 {job.city ? `${job.city}, ` : ''}{job.country}
          </span>
        )}
        
        {job.salary_range && (
          <span style={{ color: 'var(--warm-gray)' }}>
            💰 {job.salary_range}
          </span>
        )}
      </div>

      <p style={{ marginTop: '0.75rem', marginBottom: '1rem' }}>
        {job.description?.substring(0, 200)}
        {job.description?.length > 200 && '...'}
      </p>

      {job.requirements && (
        <div style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Requirements:
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
            {job.requirements.substring(0, 100)}
            {job.requirements.length > 100 && '...'}
          </p>
        </div>
      )}

      <div style={{ borderTop: '1px solid rgba(0, 0, 0, 0.1)', paddingTop: '1rem' }}>
        <div className="flex items-center justify-between" style={{ fontSize: '0.875rem' }}>
          <div>
            <p style={{ color: 'var(--warm-gray)', margin: 0 }}>
              Posted by <strong>{job.poster_name || job.poster_username}</strong>
            </p>
            <p style={{ color: 'var(--warm-gray)', margin: 0 }}>
              👁️ {job.view_count || 0} views
            </p>
          </div>

          {isOwner ? (
            <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
              <button
                onClick={() => onEdit(job)}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: 'var(--nepal-blue)',
                  color: 'white'
                }}
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => onMarkAsFilled(job.id)}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: 'var(--emerald)',
                  color: 'white'
                }}
              >
                ✓ Filled
              </button>
              <button
                onClick={() => onDelete(job.id)}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: 'var(--crimson)',
                  color: 'white'
                }}
              >
                🗑️ Delete
              </button>
            </div>
          ) : (
            <div className="flex gap-1">
              {job.application_url ? (
                <a
                  href={job.application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none' }}
                >
                  Apply Now
                </a>
              ) : job.contact_email ? (
                <a
                  href={`mailto:${job.contact_email}`}
                  className="btn btn-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none' }}
                >
                  📧 Email
                </a>
              ) : (
                <button
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                  disabled
                >
                  Contact Poster
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Create Job Modal Component
const CreateJobModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    job_type: 'full-time',
    location: '',
    country: '',
    is_remote: false,
    salary_range: '',
    requirements: '',
    application_url: '',
    contact_email: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/jobs', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      onSuccess();
    } catch (error) {
      console.error('Create job error:', error);
      alert('Failed to create job posting');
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
        <h2 className="mb-2">Post a Job</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="E.g., Software Engineer, Accountant, etc."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Company</label>
            <input
              type="text"
              className="form-input"
              placeholder="Company name"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Description *</label>
            <textarea
              className="form-textarea"
              placeholder="Provide detailed job description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows="4"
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
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Salary Range</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., $60,000 - $80,000"
                value={formData.salary_range}
                onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={formData.is_remote}
                onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
              />
              This is a remote position
            </label>
          </div>

          {!formData.is_remote && (
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="E.g., USA, UK, Australia"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="E.g., New York, London"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Requirements</label>
            <textarea
              className="form-textarea"
              placeholder="List job requirements and qualifications..."
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              rows="3"
            />
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Application Details
          </h3>

          <div className="form-group">
            <label className="form-label">Application URL</label>
            <input
              type="url"
              className="form-input"
              placeholder="https://company.com/apply"
              value={formData.application_url}
              onChange={(e) => setFormData({ ...formData, application_url: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contact Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="hr@company.com"
              value={formData.contact_email}
              onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
            />
          </div>

          <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '1rem' }}>
            Note: Job postings expire after 90 days
          </p>

          <div className="flex gap-2 mt-2">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Posting...' : 'Post Job'}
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

// Edit Job Modal Component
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
              placeholder="List job requirements..."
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
              placeholder="https://..."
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

export default JobsPage;
