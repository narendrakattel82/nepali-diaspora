const db = require('../config/database');

// Get all conversations for a user
exports.getConversations = async (req, res) => {
  try {
    const userId = req.userId;

    // Get all unique conversations with last message
    const result = await db.query(`
      WITH conversation_messages AS (
        SELECT 
          m.*,
          CASE 
            WHEN m.sender_id = $1 THEN m.recipient_id
            ELSE m.sender_id
          END as other_user_id
        FROM messages m
        WHERE m.sender_id = $1 OR m.recipient_id = $1
      ),
      latest_messages AS (
        SELECT DISTINCT ON (other_user_id)
          cm.*,
          u.username as other_username,
          u.full_name as other_name,
          u.avatar_url as other_avatar
        FROM conversation_messages cm
        JOIN users u ON cm.other_user_id = u.id
        ORDER BY cm.other_user_id, cm.created_at DESC
      ),
      unread_counts AS (
        SELECT 
          sender_id as other_user_id,
          COUNT(*) as unread_count
        FROM messages
        WHERE recipient_id = $1 AND is_read = false
        GROUP BY sender_id
      )
      SELECT 
        lm.*,
        COALESCE(uc.unread_count, 0) as unread_count
      FROM latest_messages lm
      LEFT JOIN unread_counts uc ON lm.other_user_id = uc.other_user_id
      ORDER BY lm.created_at DESC
    `, [userId]);

    res.json({ conversations: result.rows });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get messages with a specific user
exports.getMessagesWithUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { otherUserId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    // Get other user info
    const userInfo = await db.query(
      'SELECT id, username, full_name, avatar_url FROM users WHERE id = $1',
      [otherUserId]
    );

    if (userInfo.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get messages between these two users
    const messages = await db.query(`
      SELECT 
        m.*,
        sender.username as sender_username,
        sender.full_name as sender_name,
        sender.avatar_url as sender_avatar
      FROM messages m
      JOIN users sender ON m.sender_id = sender.id
      WHERE 
        (m.sender_id = $1 AND m.recipient_id = $2) OR
        (m.sender_id = $2 AND m.recipient_id = $1)
      ORDER BY m.created_at DESC
      LIMIT $3 OFFSET $4
    `, [userId, otherUserId, limit, offset]);

    // Mark messages as read
    await db.query(`
      UPDATE messages 
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE recipient_id = $1 AND sender_id = $2 AND is_read = false
    `, [userId, otherUserId]);

    res.json({
      otherUser: userInfo.rows[0],
      messages: messages.rows.reverse(), // Reverse to show oldest first
      page: parseInt(page),
      hasMore: messages.rows.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Send a message
exports.sendMessage = async (req, res) => {
  try {
    const senderId = req.userId;
    const { recipientId, content } = req.body;

    if (!recipientId || !content) {
      return res.status(400).json({ error: 'Recipient and content required' });
    }

    // Check if recipient exists
    const recipient = await db.query(
      'SELECT id, username, full_name FROM users WHERE id = $1',
      [recipientId]
    );

    if (recipient.rows.length === 0) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    // Create message
    const result = await db.query(`
      INSERT INTO messages (sender_id, recipient_id, content)
      VALUES ($1, $2, $3)
      RETURNING *
    `, [senderId, recipientId, content]);

    // Get full message data with sender info
    const fullMessage = await db.query(`
      SELECT 
        m.*,
        sender.username as sender_username,
        sender.full_name as sender_name,
        sender.avatar_url as sender_avatar
      FROM messages m
      JOIN users sender ON m.sender_id = sender.id
      WHERE m.id = $1
    `, [result.rows[0].id]);

    // Emit real-time event to recipient
    const io = req.app.get('io');
    io.to(`user-${recipientId}`).emit('new-message', {
      message: fullMessage.rows[0],
      fromUser: {
        id: senderId,
        username: fullMessage.rows[0].sender_username,
        full_name: fullMessage.rows[0].sender_name,
        avatar_url: fullMessage.rows[0].sender_avatar
      }
    });

    res.status(201).json({
      message: 'Message sent successfully',
      data: fullMessage.rows[0]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete a message
exports.deleteMessage = async (req, res) => {
  try {
    const userId = req.userId;
    const { messageId } = req.params;

    // Check if user is the sender
    const message = await db.query(
      'SELECT sender_id FROM messages WHERE id = $1',
      [messageId]
    );

    if (message.rows.length === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (message.rows[0].sender_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this message' });
    }

    await db.query('DELETE FROM messages WHERE id = $1', [messageId]);

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark conversation as read
exports.markAsRead = async (req, res) => {
  try {
    const userId = req.userId;
    const { otherUserId } = req.params;

    await db.query(`
      UPDATE messages 
      SET is_read = true, read_at = CURRENT_TIMESTAMP
      WHERE recipient_id = $1 AND sender_id = $2 AND is_read = false
    `, [userId, otherUserId]);

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await db.query(
      'SELECT COUNT(*) as count FROM messages WHERE recipient_id = $1 AND is_read = false',
      [userId]
    );

    res.json({ unreadCount: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Search users for messaging
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const userId = req.userId;

    if (!q || q.length < 2) {
      return res.json({ users: [] });
    }

    const result = await db.query(`
      SELECT id, username, full_name, avatar_url, current_country, current_city
      FROM users
      WHERE 
        id != $1 AND
        (
          username ILIKE $2 OR
          full_name ILIKE $2
        )
      LIMIT 10
    `, [userId, `%${q}%`]);

    res.json({ users: result.rows });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
