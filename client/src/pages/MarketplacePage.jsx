import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MarketplacePage = () => {
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    category: '',
    search: '',
    country: '',
    city: '',
    min_price: '',
    max_price: ''
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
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

      const [listingsRes, statsRes] = await Promise.all([
        axios.get(`/api/marketplace?${params}`),
        axios.get('/api/marketplace/stats')
      ]);

      setListings(listingsRes.data.listings);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching marketplace data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (listingId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;

    try {
      await axios.delete(`/api/marketplace/${listingId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchData();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete listing');
    }
  };

  const handleMarkAsSold = async (listingId) => {
    try {
      await axios.post(`/api/marketplace/${listingId}/sold`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchData();
    } catch (error) {
      console.error('Mark as sold error:', error);
    }
  };

  const handleEdit = (listing) => {
    setEditingListing(listing);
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
          <h1>Marketplace</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Buy and sell Nepali goods, find housing, and connect with services
          </p>
        </div>
        {isAuthenticated && (
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            + Post Listing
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
                placeholder="Search listings..."
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
              />

              <select
                className="form-select"
                value={filter.category}
                onChange={(e) => setFilter({ ...filter, category: e.target.value })}
              >
                <option value="">All Categories</option>
                <option value="goods">Goods</option>
                <option value="housing">Housing</option>
                <option value="services">Services</option>
                <option value="jobs">Jobs</option>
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
                type="number"
                className="form-input"
                placeholder="Min Price"
                value={filter.min_price}
                onChange={(e) => setFilter({ ...filter, min_price: e.target.value })}
              />

              <input
                type="number"
                className="form-input"
                placeholder="Max Price"
                value={filter.max_price}
                onChange={(e) => setFilter({ ...filter, max_price: e.target.value })}
              />
            </div>
          </div>

          {/* Category Quick Filters */}
          <div className="flex gap-1 mb-2" style={{ flexWrap: 'wrap' }}>
            {[
              { label: 'All', value: '' },
              { label: '🛍️ Goods', value: 'goods' },
              { label: '🏠 Housing', value: 'housing' },
              { label: '⚙️ Services', value: 'services' },
              { label: '💼 Jobs', value: 'jobs' }
            ].map(cat => (
              <button
                key={cat.value}
                onClick={() => setFilter({ ...filter, category: cat.value })}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: filter.category === cat.value ? 'var(--crimson)' : 'rgba(220, 20, 60, 0.1)',
                  color: filter.category === cat.value ? 'white' : 'var(--charcoal)',
                  border: 'none'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Listings */}
          <h2 className="mb-2">Active Listings</h2>
          {listings.length === 0 ? (
            <div className="card text-center">
              <p style={{ color: 'var(--warm-gray)' }}>
                No listings found. {isAuthenticated && 'Be the first to post!'}
              </p>
            </div>
          ) : (
            <div className="grid">
              {listings.map(listing => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  currentUserId={user?.id}
                  onDelete={handleDelete}
                  onMarkAsSold={handleMarkAsSold}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">Marketplace Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--crimson)', margin: 0 }}>
                  {stats.activeListings || 0}
                </p>
                <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', margin: 0 }}>
                  Active Listings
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
            <h3 className="sidebar-title">Popular Categories</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {stats.categoryCounts?.map(cat => (
                <button
                  key={cat.category}
                  onClick={() => setFilter({ ...filter, category: cat.category })}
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
                  <span style={{ textTransform: 'capitalize' }}>{cat.category}</span>
                  <span style={{ color: 'var(--warm-gray)' }}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">Safety Tips</h3>
            <ul style={{ paddingLeft: '1.25rem', color: 'var(--warm-gray)', fontSize: '0.875rem' }}>
              <li>Meet in public places</li>
              <li>Verify items before payment</li>
              <li>Use secure payment methods</li>
              <li>Report suspicious listings</li>
              <li>Trust your instincts</li>
            </ul>
          </div>

          {isAuthenticated && (
            <div className="sidebar-section">
              <h3 className="sidebar-title">Your Listings</h3>
              <Link 
                to={`/marketplace/my-listings`}
                className="btn btn-secondary"
                style={{ width: '100%', textAlign: 'center' }}
              >
                View My Listings
              </Link>
            </div>
          )}
        </aside>
      </div>

      {/* Create Listing Modal */}
      {showCreateModal && (
        <CreateListingModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchData();
          }}
        />
      )}

      {/* Edit Listing Modal */}
      {showEditModal && editingListing && (
        <EditListingModal
          listing={editingListing}
          onClose={() => {
            setShowEditModal(false);
            setEditingListing(null);
          }}
          onSuccess={() => {
            setShowEditModal(false);
            setEditingListing(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

// Listing Card Component
const ListingCard = ({ listing, currentUserId, onDelete, onMarkAsSold, onEdit }) => {
  const isOwner = currentUserId === listing.seller_id;
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  return (
    <div className="card">
      {listing.images && listing.images.length > 0 ? (
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <img
            src={listing.images[currentImageIndex]}
            alt={listing.title}
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
              borderRadius: 'var(--radius-md)'
            }}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x200?text=Image+Not+Available';
            }}
          />
          {listing.images.length > 1 && (
            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: '4px'
            }}>
              {listing.images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    border: 'none',
                    background: index === currentImageIndex ? 'white' : 'rgba(255, 255, 255, 0.5)',
                    cursor: 'pointer',
                    padding: 0
                  }}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          style={{
            width: '100%',
            height: '200px',
            background: `linear-gradient(135deg, var(--crimson) 0%, var(--nepal-blue) 100%)`,
            borderRadius: 'var(--radius-md)',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '3rem'
          }}
        >
          📦
        </div>
      )}

      <div className="flex items-center justify-between mb-1">
        <h3 style={{ margin: 0 }}>{listing.title}</h3>
        <span
          className="category-badge"
          style={{
            background: 
              listing.category === 'goods' ? 'var(--saffron)' :
              listing.category === 'housing' ? 'var(--emerald)' :
              listing.category === 'services' ? 'var(--nepal-blue)' :
              'var(--gold)'
          }}
        >
          {listing.category}
        </span>
      </div>

      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--crimson)', margin: '0.5rem 0' }}>
        {listing.price ? `${listing.currency} ${parseFloat(listing.price).toLocaleString()}` : 'Contact for price'}
      </p>

      <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '0.5rem' }}>
        📍 {listing.city}, {listing.country}
      </p>

      <p style={{ marginTop: '0.75rem', marginBottom: '1rem' }}>
        {listing.description?.substring(0, 150)}
        {listing.description?.length > 150 && '...'}
      </p>

      <div style={{ borderTop: '1px solid rgba(0, 0, 0, 0.1)', paddingTop: '1rem' }}>
        <div className="flex items-center justify-between" style={{ fontSize: '0.875rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <p style={{ color: 'var(--warm-gray)', margin: 0 }}>
              Posted by <strong>{listing.seller_name || listing.seller_username}</strong>
            </p>
            <p style={{ color: 'var(--warm-gray)', margin: 0 }}>
              👁️ {listing.view_count || 0} views
            </p>
          </div>

          {isOwner ? (
            <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
              <button
                onClick={() => onEdit(listing)}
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
                onClick={() => onMarkAsSold(listing.id)}
                className="btn"
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  background: 'var(--emerald)',
                  color: 'white'
                }}
              >
                ✓ Sold
              </button>
              <button
                onClick={() => onDelete(listing.id)}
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
            <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
              <Link
                to={`/messages/${listing.seller_id}`}
                className="btn btn-primary"
                style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none' }}
              >
                💬 Message Seller
              </Link>
              {listing.contact_email && (
                <a
                  href={`mailto:${listing.contact_email}`}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none' }}
                >
                  📧 Email
                </a>
              )}
              {listing.contact_phone && (
                <a
                  href={`tel:${listing.contact_phone}`}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', textDecoration: 'none' }}
                >
                  📞 Call
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Create Listing Modal Component
const CreateListingModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'goods',
    subcategory: '',
    price: '',
    currency: 'USD',
    location: '',
    country: '',
    city: '',
    contact_email: '',
    contact_phone: '',
    images: []
  });
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/api/marketplace', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      onSuccess();
    } catch (error) {
      console.error('Create listing error:', error);
      alert('Failed to create listing');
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
        <h2 className="mb-2">Create New Listing</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="E.g., Nepali Spices Set, 2BR Apartment, etc."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              placeholder="Provide detailed description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="goods">Goods</option>
                <option value="housing">Housing</option>
                <option value="services">Services</option>
                <option value="jobs">Jobs</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subcategory</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., Spices, Apartment, Tutoring"
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Price</label>
              <input
                type="number"
                className="form-input"
                placeholder="0.00"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Currency</label>
              <select
                className="form-select"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="AUD">AUD</option>
                <option value="CAD">CAD</option>
                <option value="NPR">NPR</option>
              </select>
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Location
          </h3>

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
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., New York, London"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Contact Information
          </h3>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="your.email@example.com"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+1 234 567 8900"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
              />
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Images
          </h3>

          <div className="form-group">
            <label className="form-label">Image URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                className="form-input"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (imageUrl.trim()) {
                    setFormData({
                      ...formData,
                      images: [...formData.images, imageUrl.trim()]
                    });
                    setImageUrl('');
                  }
                }}
              >
                Add Image
              </button>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
              Add images to make your listing more attractive. You can add multiple images.
            </p>
          </div>

          {formData.images.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Added Images ({formData.images.length}):
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {formData.images.map((img, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'relative',
                      width: '100px',
                      height: '100px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      border: '2px solid var(--off-white)'
                    }}
                  >
                    <img
                      src={img}
                      alt={`Preview ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/100?text=Invalid+URL';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          images: formData.images.filter((_, i) => i !== index)
                        });
                      }}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        background: 'var(--crimson)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-2">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Listing'}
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

// Edit Listing Modal Component
const EditListingModal = ({ listing, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: listing.title || '',
    description: listing.description || '',
    category: listing.category || 'goods',
    subcategory: listing.subcategory || '',
    price: listing.price || '',
    currency: listing.currency || 'USD',
    location: listing.location || '',
    country: listing.country || '',
    city: listing.city || '',
    contact_email: listing.contact_email || '',
    contact_phone: listing.contact_phone || '',
    images: listing.images || []
  });
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.put(`/api/marketplace/${listing.id}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      onSuccess();
    } catch (error) {
      console.error('Update listing error:', error);
      alert('Failed to update listing');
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
        <h2 className="mb-2">Edit Listing</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              className="form-input"
              placeholder="E.g., Nepali Spices Set, 2BR Apartment, etc."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-textarea"
              placeholder="Provide detailed description..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="goods">Goods</option>
                <option value="housing">Housing</option>
                <option value="services">Services</option>
                <option value="jobs">Jobs</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subcategory</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., Spices, Apartment, Tutoring"
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Price</label>
              <input
                type="number"
                className="form-input"
                placeholder="0.00"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Currency</label>
              <select
                className="form-select"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="AUD">AUD</option>
                <option value="CAD">CAD</option>
                <option value="NPR">NPR</option>
              </select>
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Location
          </h3>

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
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                placeholder="E.g., New York, London"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Contact Information
          </h3>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="your.email@example.com"
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                placeholder="+1 234 567 8900"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
              />
            </div>
          </div>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Images
          </h3>

          <div className="form-group">
            <label className="form-label">Image URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                className="form-input"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (imageUrl.trim()) {
                    setFormData({
                      ...formData,
                      images: [...formData.images, imageUrl.trim()]
                    });
                    setImageUrl('');
                  }
                }}
              >
                Add Image
              </button>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
              Add images to make your listing more attractive. You can add multiple images.
            </p>
          </div>

          {formData.images.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Added Images ({formData.images.length}):
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {formData.images.map((img, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'relative',
                      width: '100px',
                      height: '100px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      border: '2px solid var(--off-white)'
                    }}
                  >
                    <img
                      src={img}
                      alt={`Preview ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/100?text=Invalid+URL';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          images: formData.images.filter((_, i) => i !== index)
                        });
                      }}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        background: 'var(--crimson)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-2">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Listing'}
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

export default MarketplacePage;
