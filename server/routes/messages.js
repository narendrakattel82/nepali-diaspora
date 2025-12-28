const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get all conversations
router.get('/messages/conversations', messageController.getConversations);

// Get messages with specific user
router.get('/messages/user/:otherUserId', messageController.getMessagesWithUser);

// Send a message
router.post('/messages', messageController.sendMessage);

// Delete a message
router.delete('/messages/:messageId', messageController.deleteMessage);

// Mark conversation as read
router.put('/messages/user/:otherUserId/read', messageController.markAsRead);

// Get unread count
router.get('/messages/unread-count', messageController.getUnreadCount);

// Search users for messaging
router.get('/messages/search-users', messageController.searchUsers);

module.exports = router;
