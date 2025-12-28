const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// Public profile view (with optional auth to hide email from others)
router.get('/profile/:userId', optionalAuth, profileController.getProfile);

// Get user's threads
router.get('/profile/:userId/threads', profileController.getUserThreads);

// Get user's posts
router.get('/profile/:userId/posts', profileController.getUserPosts);

// Update own profile (requires authentication)
router.put('/profile', authenticateToken, profileController.updateProfile);

module.exports = router;
