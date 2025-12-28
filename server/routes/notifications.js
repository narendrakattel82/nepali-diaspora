const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticateToken } = require('../middleware/auth');

// All notification routes require authentication
router.use(authenticateToken);

// Get notifications
router.get('/notifications', notificationController.getNotifications);

// Mark notification as read
router.put('/notifications/:notificationId/read', notificationController.markAsRead);

// Mark all notifications as read
router.put('/notifications/read-all', notificationController.markAllAsRead);

// Delete notification
router.delete('/notifications/:notificationId', notificationController.deleteNotification);

// Notification preferences
router.get('/notifications/preferences', notificationController.getPreferences);
router.put('/notifications/preferences', notificationController.updatePreferences);

// Push notification subscriptions
router.post('/notifications/push/subscribe', notificationController.subscribePush);
router.post('/notifications/push/unsubscribe', notificationController.unsubscribePush);

module.exports = router;
