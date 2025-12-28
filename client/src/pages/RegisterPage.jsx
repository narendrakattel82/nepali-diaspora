import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: '',
    full_name: '',
    current_country: '',
    current_city: '',
    nepal_province: '',
    nepal_district: '',
    profession: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const nepalProvinces = [
    'Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(formData);
      setRegisteredEmail(formData.email);
      setSuccess(true);
      
      // Redirect to login after 5 seconds
      setTimeout(() => {
        navigate('/login');
      }, 5000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Show success message
  if (success) {
    return (
      <div className="container" style={{ marginTop: '6rem', marginBottom: '4rem', maxWidth: '600px' }}>
        <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>✅</div>
          <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--emerald)' }}>
            Account Created Successfully!
          </h1>
          <p style={{ fontSize: '1.125rem', color: 'var(--charcoal)', marginBottom: '2rem' }}>
            Welcome to the Nepali Diaspora Community!
          </p>

          <div 
            style={{
              background: 'rgba(255, 153, 51, 0.1)',
              border: '2px solid var(--saffron)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              marginBottom: '2rem'
            }}
          >
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--charcoal)', marginBottom: '0.75rem' }}>
              📧 Please verify your email address
            </p>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: 'var(--warm-gray)' }}>
              We've sent a verification link to <strong>{registeredEmail}</strong>
            </p>
            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', color: 'var(--warm-gray)' }}>
              Click the link in the email to verify your account and access all features.
            </p>
          </div>

          <p style={{ fontSize: '0.9375rem', color: 'var(--warm-gray)', marginBottom: '1rem' }}>
            Redirecting to login page in 5 seconds...
          </p>

          <Link to="/login" className="btn btn-primary">
            Go to Login Now
          </Link>
        </div>

        <div className="card mt-2" style={{ background: 'var(--off-white)', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Didn't receive the email?</h3>
          <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--warm-gray)', fontSize: '0.9375rem' }}>
            <li>Check your spam or junk folder</li>
            <li>Make sure the email address is correct</li>
            <li>
              <Link to="/resend-verification" style={{ color: 'var(--crimson)', fontWeight: 600 }}>
                Request a new verification link
              </Link>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <div className="card">
          <h2 className="text-center mb-2">Join Our Community</h2>
          <p className="text-center mb-3" style={{ color: 'var(--warm-gray)' }}>
            Connect with Nepalis worldwide
          </p>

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

          <form onSubmit={handleSubmit}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  className="form-input"
                  placeholder="Your full name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Username *</label>
                <input
                  type="text"
                  name="username"
                  className="form-input"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="your.email@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
              </div>
            </div>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>
              Current Location
            </h3>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  name="current_country"
                  className="form-input"
                  placeholder="e.g., USA, UK, Australia"
                  value={formData.current_country}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  name="current_city"
                  className="form-input"
                  placeholder="e.g., New York, London"
                  value={formData.current_city}
                  onChange={handleChange}
                />
              </div>
            </div>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem', fontSize: '1.25rem' }}>
              Origin in Nepal
            </h3>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Province</label>
                <select
                  name="nepal_province"
                  className="form-select"
                  value={formData.nepal_province}
                  onChange={handleChange}
                >
                  <option value="">Select Province</option>
                  {nepalProvinces.map(province => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">District</label>
                <input
                  type="text"
                  name="nepal_district"
                  className="form-input"
                  placeholder="e.g., Kathmandu, Pokhara"
                  value={formData.nepal_district}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Profession</label>
              <input
                type="text"
                name="profession"
                className="form-input"
                placeholder="e.g., Software Engineer, Doctor, Student"
                value={formData.profession}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '2rem' }}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center mt-2" style={{ color: 'var(--warm-gray)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--crimson)', fontWeight: 600 }}>
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
