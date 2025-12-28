import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MyListingsPage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, sold, expired
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingListing, setEditingListing] = useState(null);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchMyListings();
  }, [isAuthenticated, filter]);

  const fetchMyListings = async () => {
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') {
        params.append('status', filter);
      }

      const response = await axios.get(`/api/marketplace-my-listings?${params}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setListings(response.data.listings);
    } catch (error) {
      console.error('Error fetching my listings:', error);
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
      fetchMyListings();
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
      fetchMyListings();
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
          <h1>My Listings</h1>
          <p style={{ color: 'var(--warm-gray)', marginTop: '0.5rem' }}>
            Manage your marketplace listings
          </p>
        </div>
        <Link to="/marketplace" className="btn btn-primary">
          + Create New Listing
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="card mb-2">
        <div className="flex gap-2" style={{ borderBottom: '2px solid var(--off-white)' }}>
          {['all', 'active', 'sold', 'expired'].map(status => (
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

      {/* Listings Grid */}
      {listings.length === 0 ? (
        <div className="card text-center">
          <p style={{ color: 'var(--warm-gray)' }}>
            {filter === 'all' 
              ? "You haven't created any listings yet."
              : `No ${filter} listings found.`
            }
          </p>
          <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="grid grid-3">
          {listings.map(listing => (
            <MyListingCard
              key={listing.id}
              listing={listing}
              onDelete={handleDelete}
              onMarkAsSold={handleMarkAsSold}
              onEdit={handleEdit}
            />
          ))}
        </div>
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
            fetchMyListings();
          }}
        />
      )}
    </div>
  );
};

// My Listing Card Component
const MyListingCard = ({ listing, onDelete, onMarkAsSold, onEdit }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const getStatusBadge = (status) => {
    const styles = {
      active: { background: 'var(--emerald)', color: 'white' },
      sold: { background: 'var(--warm-gray)', color: 'white' },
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
        <h3 style={{ margin: 0, flex: 1 }}>{listing.title}</h3>
        {getStatusBadge(listing.status)}
      </div>

      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--crimson)', margin: '0.5rem 0' }}>
        {listing.price ? `${listing.currency} ${parseFloat(listing.price).toLocaleString()}` : 'Contact for price'}
      </p>

      <p style={{ fontSize: '0.875rem', color: 'var(--warm-gray)', marginBottom: '0.5rem' }}>
        📍 {listing.city}, {listing.country}
      </p>

      <p style={{ marginTop: '0.75rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
        {listing.description?.substring(0, 100)}
        {listing.description?.length > 100 && '...'}
      </p>

      <div style={{ borderTop: '1px solid rgba(0, 0, 0, 0.1)', paddingTop: '1rem' }}>
        <div className="flex items-center justify-between" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--warm-gray)' }}>
            <span>👁️ {listing.view_count || 0} views</span>
            <span>📅 {new Date(listing.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
          <button
            onClick={() => onEdit(listing)}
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
          {listing.status === 'active' && (
            <button
              onClick={() => onMarkAsSold(listing.id)}
              className="btn"
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.875rem',
                background: 'var(--emerald)',
                color: 'white',
                flex: 1
              }}
            >
              ✓ Sold
            </button>
          )}
          <button
            onClick={() => onDelete(listing.id)}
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

// Edit Listing Modal Component (same as in MarketplacePage)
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
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
              rows="4"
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
              <label className="form-label">Price</label>
              <input
                type="number"
                className="form-input"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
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

          <h3 style={{ marginTop: '1rem', marginBottom: '1rem', fontSize: '1.125rem' }}>
            Images
          </h3>

          <div className="form-group">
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
                Add
              </button>
            </div>
          </div>

          {formData.images.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {formData.images.map((img, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'relative',
                      width: '80px',
                      height: '80px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden'
                    }}
                  >
                    <img
                      src={img}
                      alt={`Preview ${index + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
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
                        width: '20px',
                        height: '20px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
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

export default MyListingsPage;
