const db = require('../config/database');
const emailService = require('../services/emailService');

// Get user's notifications
exports.getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unread_only = false } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE n.user_id = $1';
    let params = [req.userId];

    if (unread_only === 'true') {
      whereClause += ' AND n.read = false';
    }

    const result = await db.query(`
      SELECT 
        n.*,
        u.username as related_username,
        u.full_name as related_user_name,
        u.avatar_url as related_user_avatar
      FROM notifications n
      LEFT JOIN users u ON n.related_user_id = u.id
      ${whereClause}
      ORDER BY n.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const countResult = await db.query(`
      SELECT COUNT(*) FROM notifications n ${whereClause}
    `, params);

    const unreadResult = await db.query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read = false',
      [req.userId]
    );

    res.json({
      notifications: result.rows,
      total: parseInt(countResult.rows[0].count),
      unread: parseInt(unreadResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const result = await db.query(
      'UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2 RETURNING *',
      [notificationId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ notification: result.rows[0] });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET read = true WHERE user_id = $1 AND read = false',
      [req.userId]
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const result = await db.query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING *',
      [notificationId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get notification preferences
exports.getPreferences = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = $1',
      [req.userId]
    );

    if (result.rows.length === 0) {
      // Create default preferences if they don't exist
      const newPrefs = await db.query(
        'INSERT INTO notification_preferences (user_id) VALUES ($1) RETURNING *',
        [req.userId]
      );
      return res.json({ preferences: newPrefs.rows[0] });
    }

    res.json({ preferences: result.rows[0] });
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update notification preferences
exports.updatePreferences = async (req, res) => {
  try {
    const {
      email_replies,
      email_mentions,
      email_events,
      email_messages,
      email_digest,
      push_replies,
      push_mentions,
      push_events,
      push_messages
    } = req.body;

    const result = await db.query(`
      UPDATE notification_preferences SET
        email_replies = COALESCE($1, email_replies),
        email_mentions = COALESCE($2, email_mentions),
        email_events = COALESCE($3, email_events),
        email_messages = COALESCE($4, email_messages),
        email_digest = COALESCE($5, email_digest),
        push_replies = COALESCE($6, push_replies),
        push_mentions = COALESCE($7, push_mentions),
        push_events = COALESCE($8, push_events),
        push_messages = COALESCE($9, push_messages),
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $10
      RETURNING *
    `, [
      email_replies, email_mentions, email_events, email_messages, email_digest,
      push_replies, push_mentions, push_events, push_messages,
      req.userId
    ]);

    res.json({ preferences: result.rows[0] });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Subscribe to push notifications
exports.subscribePush = async (req, res) => {
  try {
    const { endpoint, keys } = req.body;

    if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
      return res.status(400).json({ error: 'Missing subscription data' });
    }

    // Store subscription
    await db.query(`
      INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (user_id, endpoint) DO UPDATE
      SET p256dh = $3, auth = $4, user_agent = $5
    `, [req.userId, endpoint, keys.p256dh, keys.auth, req.headers['user-agent']]);

    res.json({ message: 'Push subscription saved' });
  } catch (error) {
    console.error('Subscribe push error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Unsubscribe from push notifications
exports.unsubscribePush = async (req, res) => {
  try {
    const { endpoint } = req.body;

    await db.query(
      'DELETE FROM push_subscriptions WHERE user_id = $1 AND endpoint = $2',
      [req.userId, endpoint]
    );

    res.json({ message: 'Push subscription removed' });
  } catch (error) {
    console.error('Unsubscribe push error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Helper function to create notification
exports.createNotification = async (data) => {
  try {
    const {
      userId,
      type,
      title,
      message,
      link,
      relatedUserId,
      relatedContentType,
      relatedContentId
    } = data;

    // Create notification
    const result = await db.query(`
      INSERT INTO notifications (
        user_id, type, title, message, link,
        related_user_id, related_content_type, related_content_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [userId, type, title, message, link, relatedUserId, relatedContentType, relatedContentId]);

    const notification = result.rows[0];

    // Check user preferences
    const prefsResult = await db.query(
      'SELECT * FROM notification_preferences WHERE user_id = $1',
      [userId]
    );

    if (prefsResult.rows.length > 0) {
      const prefs = prefsResult.rows[0];

      // Send email if enabled for this type
      const emailEnabled = 
        (type === 'reply' && prefs.email_replies) ||
        (type === 'mention' && prefs.email_mentions) ||
        (type.includes('event') && prefs.email_events) ||
        (type === 'message' && prefs.email_messages);

      if (emailEnabled && !notification.emailed) {
        // Get user email
        const userResult = await db.query(
          'SELECT email, username FROM users WHERE id = $1',
          [userId]
        );

        if (userResult.rows.length > 0) {
          const user = userResult.rows[0];
          await emailService.sendNotificationEmail(user.email, user.username, notification);

          // Mark as emailed
          await db.query(
            'UPDATE notifications SET emailed = true WHERE id = $1',
            [notification.id]
          );
        }
      }

      // TODO: Send push notification if enabled
      // This would integrate with web push API
    }

    return notification;
  } catch (error) {
    console.error('Create notification error:', error);
    throw error;
  }
};
