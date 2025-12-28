import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Connect with Nepalis Around the World</h1>
            <p>
              A vibrant community platform for the Nepali diaspora. Share experiences,
              find support, and stay connected to your heritage.
            </p>
            {!isAuthenticated && (
              <div className="flex items-center justify-center gap-2">
                <Link to="/register" className="btn btn-primary">
                  Join Our Community
                </Link>
                <Link to="/forum" className="btn btn-outline">
                  Explore Forum
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container" style={{ marginTop: '4rem', marginBottom: '4rem' }}>
        <h2 className="text-center mb-3">Why Join Our Community?</h2>
        
        <div className="grid grid-3">
          <div className="card">
            <h3 className="text-crimson mb-1">🌏 Global Network</h3>
            <p>
              Connect with Nepalis in over 100 countries. Find people from your
              hometown, province, or share your profession.
            </p>
          </div>

          <div className="card">
            <h3 className="text-crimson mb-1">💬 Active Forums</h3>
            <p>
              Discuss everything from life abroad to Nepal's politics, share
              advice on remittances, education, and cultural traditions.
            </p>
          </div>

          <div className="card">
            <h3 className="text-crimson mb-1">🎉 Cultural Events</h3>
            <p>
              Never miss Dashain, Tihar, or Teej. Find local celebrations,
              virtual events, and connect with your community.
            </p>
          </div>

          <div className="card">
            <h3 className="text-crimson mb-1">📚 Resources</h3>
            <p>
              Access visa guides, recipes, language tools, and cultural
              resources. Share your knowledge with others.
            </p>
          </div>

          <div className="card">
            <h3 className="text-crimson mb-1">💼 Opportunities</h3>
            <p>
              Find jobs, housing, business partners, and mentorship. Buy and
              sell Nepali goods from anywhere.
            </p>
          </div>

          <div className="card">
            <h3 className="text-crimson mb-1">🤝 Support Network</h3>
            <p>
              Get immigration advice, mental health support, and help during
              emergencies. We're here for each other.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={{ background: 'var(--sand)', padding: '3rem 0' }}>
        <div className="container">
          <div className="grid grid-4 text-center">
            <div>
              <h2 className="text-crimson" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                10K+
              </h2>
              <p style={{ fontWeight: 600 }}>Active Members</p>
            </div>
            <div>
              <h2 className="text-crimson" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                50K+
              </h2>
              <p style={{ fontWeight: 600 }}>Discussions</p>
            </div>
            <div>
              <h2 className="text-crimson" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                100+
              </h2>
              <p style={{ fontWeight: 600 }}>Countries</p>
            </div>
            <div>
              <h2 className="text-crimson" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                500+
              </h2>
              <p style={{ fontWeight: 600 }}>Events/Year</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container text-center" style={{ margin: '4rem auto' }}>
        <h2 className="mb-2">Ready to Connect?</h2>
        <p style={{ fontSize: '1.125rem', marginBottom: '2rem', color: 'var(--warm-gray)' }}>
          Join thousands of Nepalis sharing their journey abroad
        </p>
        {!isAuthenticated && (
          <Link to="/register" className="btn btn-primary" style={{ fontSize: '1.125rem' }}>
            Create Your Free Account
          </Link>
        )}
      </section>
    </div>
  );
};

export default HomePage;
