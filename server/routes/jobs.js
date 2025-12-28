const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/jobs', optionalAuth, jobController.getJobs);
router.get('/jobs/stats', jobController.getStats);
router.get('/jobs/featured', jobController.getFeaturedJobs);
router.get('/jobs/:jobId', optionalAuth, jobController.getJob);
router.get('/jobs/user/:userId', jobController.getUserJobs);

// Protected routes
router.get('/jobs-my-listings', authenticateToken, jobController.getMyJobs);
router.post('/jobs', authenticateToken, jobController.createJob);
router.put('/jobs/:jobId', authenticateToken, jobController.updateJob);
router.delete('/jobs/:jobId', authenticateToken, jobController.deleteJob);
router.post('/jobs/:jobId/filled', authenticateToken, jobController.markAsFilled);

module.exports = router;
