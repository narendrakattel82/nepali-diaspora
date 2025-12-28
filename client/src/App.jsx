import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import ScrollToTop from './components/ScrollToTop';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForumPage from './pages/ForumPage';
import NewThreadPage from './pages/NewThreadPage';
import CategoryPage from './pages/CategoryPage';
import ThreadDetailPage from './pages/ThreadDetailPage';
import EventsPage from './pages/EventsPage';
import MarketplacePage from './pages/MarketplacePage';
import MyListingsPage from './pages/MyListingsPage';
import JobsPage from './pages/JobsPage';
import MyJobsPage from './pages/MyJobsPage';
import MessagesPage from './pages/MessagesPage';
import ConversationPage from './pages/ConversationPage';
import ProfilePage from './pages/ProfilePage';
import ResourcesPage from './pages/ResourcesPage';
import NotificationsPage from './pages/NotificationsPage';
import NotificationSettingsPage from './pages/NotificationSettingsPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ResendVerificationPage from './pages/ResendVerificationPage';
import EmailVerificationBanner from './components/EmailVerificationBanner';
import './styles/main.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="App">
          <Header />
          <EmailVerificationBanner />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
              <Route path="/resend-verification" element={<ResendVerificationPage />} />
              <Route path="/forum" element={<ForumPage />} />
              <Route path="/forum/new-thread" element={<NewThreadPage />} />
              <Route path="/forum/category/:categoryId" element={<CategoryPage />} />
              <Route path="/forum/thread/:threadId" element={<ThreadDetailPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/marketplace" element={<MarketplacePage />} />
              <Route path="/marketplace/my-listings" element={<MyListingsPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/my-jobs" element={<MyJobsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/messages/:userId" element={<ConversationPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:userId" element={<ProfilePage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings/notifications" element={<NotificationSettingsPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

// Placeholder component for unimplemented pages
const ComingSoon = ({ page }) => (
  <div className="container text-center" style={{ marginTop: '4rem', marginBottom: '4rem' }}>
    <h2>{page} Coming Soon!</h2>
    <p style={{ color: 'var(--warm-gray)', marginTop: '1rem' }}>
      We're working hard to bring you this feature. Check back soon!
    </p>
  </div>
);

const Footer = () => (
  <footer style={{
    background: 'var(--nepal-blue-dark)',
    color: 'var(--pure-white)',
    padding: '3rem 0 1.5rem',
    marginTop: '4rem'
  }}>
    <div className="container">
      <div className="grid grid-4 mb-3">
        <div>
          <h4 style={{ color: 'var(--pure-white)', marginBottom: '1rem' }}>About</h4>
          <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>
            Connecting Nepalis worldwide through community, culture, and support.
          </p>
        </div>
        <div>
          <h4 style={{ color: 'var(--pure-white)', marginBottom: '1rem' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '0.5rem' }}>
              <a href="/forum" style={{ color: 'var(--pure-white)', opacity: 0.9, textDecoration: 'none' }}>
                Forum
              </a>
            </li>
            <li style={{ marginBottom: '0.5rem' }}>
              <a href="/events" style={{ color: 'var(--pure-white)', opacity: 0.9, textDecoration: 'none' }}>
                Events
              </a>
            </li>
            <li style={{ marginBottom: '0.5rem' }}>
              <a href="/resources" style={{ color: 'var(--pure-white)', opacity: 0.9, textDecoration: 'none' }}>
                Resources
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 style={{ color: 'var(--pure-white)', marginBottom: '1rem' }}>Community</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '0.5rem' }}>
              <a href="#" style={{ color: 'var(--pure-white)', opacity: 0.9, textDecoration: 'none' }}>
                Guidelines
              </a>
            </li>
            <li style={{ marginBottom: '0.5rem' }}>
              <a href="#" style={{ color: 'var(--pure-white)', opacity: 0.9, textDecoration: 'none' }}>
                Privacy Policy
              </a>
            </li>
            <li style={{ marginBottom: '0.5rem' }}>
              <a href="#" style={{ color: 'var(--pure-white)', opacity: 0.9, textDecoration: 'none' }}>
                Terms of Service
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 style={{ color: 'var(--pure-white)', marginBottom: '1rem' }}>Connect</h4>
          <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>
            Follow us on social media to stay updated with the latest news and events.
          </p>
        </div>
      </div>
      <div style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        paddingTop: '1.5rem',
        textAlign: 'center',
        fontSize: '0.875rem',
        opacity: 0.8
      }}>
        <p>© 2024 Nepali Diaspora Community. Built with ❤️ for Nepalis worldwide.</p>
      </div>
    </div>
  </footer>
);

export default App;
