const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forumController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// Categories
router.get('/categories', forumController.getCategories);

// Threads
router.get('/categories/:categoryId/threads', optionalAuth, forumController.getThreads);
router.post('/threads', authenticateToken, forumController.createThread);
router.get('/threads/:threadId', optionalAuth, forumController.getThread);
router.get('/search', optionalAuth, forumController.searchThreads);

// Posts
router.post('/threads/:threadId/posts', authenticateToken, forumController.createPost);

// Voting
router.post('/vote', authenticateToken, forumController.vote);

module.exports = router;
