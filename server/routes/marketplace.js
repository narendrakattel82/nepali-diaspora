const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplaceController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/marketplace', optionalAuth, marketplaceController.getListings);
router.get('/marketplace/stats', marketplaceController.getStats);
router.get('/marketplace/:listingId', optionalAuth, marketplaceController.getListing);
router.get('/marketplace/user/:userId', marketplaceController.getUserListings);

// Protected routes
router.get('/marketplace-my-listings', authenticateToken, marketplaceController.getMyListings);
router.post('/marketplace', authenticateToken, marketplaceController.createListing);
router.put('/marketplace/:listingId', authenticateToken, marketplaceController.updateListing);
router.delete('/marketplace/:listingId', authenticateToken, marketplaceController.deleteListing);
router.post('/marketplace/:listingId/sold', authenticateToken, marketplaceController.markAsSold);

module.exports = router;
