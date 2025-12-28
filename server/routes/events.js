const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/events', optionalAuth, eventController.getEvents);
router.get('/events/:eventId', optionalAuth, eventController.getEvent);
router.get('/festivals', eventController.getFestivals);

// Protected routes
router.post('/events', authenticateToken, eventController.createEvent);
router.put('/events/:eventId', authenticateToken, eventController.updateEvent);
router.delete('/events/:eventId', authenticateToken, eventController.deleteEvent);
router.post('/events/:eventId/rsvp', authenticateToken, eventController.rsvpEvent);
router.get('/events/:eventId/rsvp', authenticateToken, eventController.getUserRsvp);

module.exports = router;
