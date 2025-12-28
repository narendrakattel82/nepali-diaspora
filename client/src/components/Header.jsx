import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Header = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const location = useLocation();

  // Close mobile menu when route changes
  useEffect(() => {
    if (mobileMenuOpen) {
      setClosing(true);
      setMobileMenuOpen(false);
      // Reset closing state after a brief moment
      setTimeout(() => setClosing(false), 50);
    }
  }, [location.pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const closeMobileMenu = () => {
    setClosing(true);
    setMobileMenuOpen(false);
    setTimeout(() => setClosing(false), 50);
  };

  const handleLinkClick = () => {
    // Close menu immediately without animation delay
    setClosing(true);
    setMobileMenuOpen(false);
    setTimeout(() => setClosing(false), 50);
  };

  const NavLink = ({ to, children, onClick }) => (
    <Link
      to={to}
      onClick={onClick || handleLinkClick}
      style={{
        color: isActive(to) ? 'var(--crimson)' : 'var(--charcoal)',
        fontWeight: isActive(to) ? 600 : 400,
        borderBottom: isActive(to) ? '2px solid var(--crimson)' : 'none',
        paddingBottom: '0.25rem'
      }}
    >
      {children}
    </Link>
  );

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo" onClick={closeMobileMenu}>
            <div className="logo-icon">नेपाल</div>
            <span className="logo-text">Nepali Diaspora</span>
          </Link>
          
          {/* Desktop Navigation */}
          <nav className="nav nav-desktop">
            <NavLink to="/forum">Forum</NavLink>
            <NavLink to="/events">Events</NavLink>
            <NavLink to="/marketplace">Marketplace</NavLink>
            <NavLink to="/jobs">Jobs</NavLink>
            {isAuthenticated && <NavLink to="/messages">Messages</NavLink>}
            <NavLink to="/resources">Resources</NavLink>
            
            {isAuthenticated && <NotificationBell />}
            
            {isAuthenticated ? (
              <>
                <NavLink to="/profile">Profile</NavLink>
                <button onClick={logout} className="btn btn-outline">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline">Login</Link>
                <Link to="/register" className="btn btn-secondary">Join Us</Link>
              </>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="mobile-controls">
            {isAuthenticated && <NotificationBell />}
            
            <button
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <>
          {/* Overlay */}
          <div 
            className={`mobile-menu-overlay ${closing ? 'closing' : ''}`}
            onClick={closeMobileMenu}
          />
          
          {/* Menu Panel */}
          <nav className={`mobile-menu ${closing ? 'closing' : ''}`}>
            <div className="mobile-menu-header">
              <h3>Menu</h3>
              <button 
                onClick={closeMobileMenu}
                className="mobile-menu-close"
              >
                ✕
              </button>
            </div>

            <div className="mobile-menu-content">
              {/* User Info */}
              {isAuthenticated && user && (
                <div className="mobile-user-info">
                  <div className="mobile-avatar">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.username} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.username[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="mobile-username">{user.full_name || user.username}</div>
                    <div className="mobile-user-email">@{user.username}</div>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="mobile-nav-section">
                <div className="mobile-nav-label">Community</div>
                <NavLink to="/forum">📋 Forum</NavLink>
                <NavLink to="/events">📅 Events</NavLink>
                <NavLink to="/marketplace">🛍️ Marketplace</NavLink>
                <NavLink to="/jobs">💼 Jobs</NavLink>
                <NavLink to="/resources">📚 Resources</NavLink>
              </div>

              {isAuthenticated && (
                <div className="mobile-nav-section">
                  <div className="mobile-nav-label">My Content</div>
                  <NavLink to="/my-listings">📦 My Listings</NavLink>
                  <NavLink to="/my-jobs">💼 My Jobs</NavLink>
                  <NavLink to="/messages">✉️ Messages</NavLink>
                  <NavLink to="/notifications">🔔 Notifications</NavLink>
                </div>
              )}

              {/* Account Section */}
              <div className="mobile-nav-section">
                <div className="mobile-nav-label">Account</div>
                {isAuthenticated ? (
                  <>
                    <NavLink to="/profile">👤 Profile</NavLink>
                    <NavLink to="/settings/notifications">⚙️ Settings</NavLink>
                    <button 
                      onClick={() => {
                        logout();
                        closeMobileMenu();
                      }}
                      className="mobile-logout-btn"
                    >
                      🚪 Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link 
                      to="/login" 
                      onClick={closeMobileMenu}
                      className="mobile-auth-btn mobile-login-btn"
                    >
                      Login
                    </Link>
                    <Link 
                      to="/register" 
                      onClick={closeMobileMenu}
                      className="mobile-auth-btn mobile-register-btn"
                    >
                      Join Community
                    </Link>
                  </>
                )}
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
};

export default Header;
