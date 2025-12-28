const db = require('../config/database');
const notificationController = require('./notificationController');

// Get all events
exports.getEvents = async (req, res) => {
  try {
    const { upcoming = true, country, city, type, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let params = [];
    let paramCount = 0;

    if (upcoming === 'true') {
      whereConditions.push('e.start_date >= CURRENT_TIMESTAMP');
    }

    if (country) {
      paramCount++;
      whereConditions.push(`e.country = $${paramCount}`);
      params.push(country);
    }

    if (city) {
      paramCount++;
      whereConditions.push(`e.city = $${paramCount}`);
      params.push(city);
    }

    if (type) {
      paramCount++;
      whereConditions.push(`e.event_type = $${paramCount}`);
      params.push(type);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    const result = await db.query(`
      SELECT 
        e.*,
        u.username as creator_username,
        u.full_name as creator_name,
        u.avatar_url as creator_avatar
      FROM events e
      JOIN users u ON e.creator_id = u.id
      ${whereClause}
      ORDER BY e.start_date ASC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...params, limit, offset]);

    const countResult = await db.query(`
      SELECT COUNT(*) FROM events e ${whereClause}
    `, params);

    res.json({
      events: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get single event
exports.getEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const result = await db.query(`
      SELECT 
        e.*,
        u.username as creator_username,
        u.full_name as creator_name,
        u.avatar_url as creator_avatar
      FROM events e
      JOIN users u ON e.creator_id = u.id
      WHERE e.id = $1
    `, [eventId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Get attendees
    const attendeesResult = await db.query(`
      SELECT 
        ea.status,
        u.id,
        u.username,
        u.full_name,
        u.avatar_url
      FROM event_attendees ea
      JOIN users u ON ea.user_id = u.id
      WHERE ea.event_id = $1
      ORDER BY ea.created_at ASC
    `, [eventId]);

    res.json({
      event: result.rows[0],
      attendees: attendeesResult.rows
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create event
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      event_type,
      start_date,
      end_date,
      location,
      country,
      city,
      is_virtual,
      event_format,
      virtual_link,
      streaming_platform,
      stream_url,
      recording_url,
      chat_enabled,
      chat_url,
      requires_registration,
      max_attendees,
      timezone,
      image_url,
      tags
    } = req.body;

    if (!title || !start_date || !event_type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await db.query(`
      INSERT INTO events (
        creator_id, title, description, event_type, start_date, end_date,
        location, country, city, is_virtual, event_format, virtual_link,
        streaming_platform, stream_url, recording_url, chat_enabled, chat_url,
        requires_registration, max_attendees, timezone, image_url, tags
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
      RETURNING *
    `, [
      req.userId, title, description, event_type, start_date, end_date,
      location, country, city, is_virtual, event_format || 'in-person', virtual_link,
      streaming_platform, stream_url, recording_url, chat_enabled || false, chat_url,
      requires_registration || false, max_attendees, timezone || 'UTC', image_url, tags || []
    ]);

    res.status(201).json({
      message: 'Event created successfully',
      event: result.rows[0]
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const {
      title,
      description,
      event_type,
      start_date,
      end_date,
      location,
      country,
      city,
      is_virtual,
      event_format,
      virtual_link,
      streaming_platform,
      stream_url,
      recording_url,
      chat_enabled,
      chat_url,
      requires_registration,
      max_attendees,
      timezone,
      image_url,
      tags
    } = req.body;

    // Check if user is event creator
    const eventCheck = await db.query(
      'SELECT creator_id FROM events WHERE id = $1',
      [eventId]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (eventCheck.rows[0].creator_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const result = await db.query(`
      UPDATE events SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        event_type = COALESCE($3, event_type),
        start_date = COALESCE($4, start_date),
        end_date = COALESCE($5, end_date),
        location = COALESCE($6, location),
        country = COALESCE($7, country),
        city = COALESCE($8, city),
        is_virtual = COALESCE($9, is_virtual),
        event_format = COALESCE($10, event_format),
        virtual_link = COALESCE($11, virtual_link),
        streaming_platform = COALESCE($12, streaming_platform),
        stream_url = COALESCE($13, stream_url),
        recording_url = COALESCE($14, recording_url),
        chat_enabled = COALESCE($15, chat_enabled),
        chat_url = COALESCE($16, chat_url),
        requires_registration = COALESCE($17, requires_registration),
        max_attendees = COALESCE($18, max_attendees),
        timezone = COALESCE($19, timezone),
        image_url = COALESCE($20, image_url),
        tags = COALESCE($21, tags)
      WHERE id = $22
      RETURNING *
    `, [
      title, description, event_type, start_date, end_date,
      location, country, city, is_virtual, event_format, virtual_link,
      streaming_platform, stream_url, recording_url, chat_enabled, chat_url,
      requires_registration, max_attendees, timezone, image_url, tags,
      eventId
    ]);

    res.json({
      message: 'Event updated successfully',
      event: result.rows[0]
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Check if user is event creator
    const eventCheck = await db.query(
      'SELECT creator_id FROM events WHERE id = $1',
      [eventId]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (eventCheck.rows[0].creator_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await db.query('DELETE FROM events WHERE id = $1', [eventId]);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// RSVP to event
exports.rsvpEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { status } = req.body; // going, interested, not_going

    if (!['going', 'interested', 'not_going'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Check if already RSVP'd
    const existingRsvp = await db.query(
      'SELECT id FROM event_attendees WHERE event_id = $1 AND user_id = $2',
      [eventId, req.userId]
    );

    if (existingRsvp.rows.length > 0) {
      // Update existing RSVP
      await db.query(
        'UPDATE event_attendees SET status = $1 WHERE event_id = $2 AND user_id = $3',
        [status, eventId, req.userId]
      );
    } else {
      // Create new RSVP
      await db.query(
        'INSERT INTO event_attendees (event_id, user_id, status) VALUES ($1, $2, $3)',
        [eventId, req.userId, status]
      );
    }

    // Update attendee count
    const countResult = await db.query(
      "SELECT COUNT(*) FROM event_attendees WHERE event_id = $1 AND status IN ('going', 'interested')",
      [eventId]
    );

    await db.query(
      'UPDATE events SET attendee_count = $1 WHERE id = $2',
      [parseInt(countResult.rows[0].count), eventId]
    );

    // Create notification for event creator (if someone RSVPs as "going")
    if (status === 'going') {
      try {
        const eventResult = await db.query(`
          SELECT e.creator_id, e.title, u.username
          FROM events e
          JOIN users u ON e.creator_id = u.id
          WHERE e.id = $1
        `, [eventId]);

        const event = eventResult.rows[0];

        // Get user who RSVP'd
        const userResult = await db.query(
          'SELECT username FROM users WHERE id = $1',
          [req.userId]
        );

        if (event && event.creator_id !== req.userId && userResult.rows.length > 0) {
          await notificationController.createNotification({
            userId: event.creator_id,
            type: 'rsvp',
            title: 'New RSVP for your event',
            message: `${userResult.rows[0].username} is attending "${event.title}"`,
            link: `/events`,
            relatedUserId: req.userId,
            relatedContentType: 'event',
            relatedContentId: eventId
          });
        }
      } catch (notifError) {
        console.error('RSVP notification error:', notifError);
      }
    }

    res.json({ message: 'RSVP updated successfully', status });
  } catch (error) {
    console.error('RSVP event error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's RSVP status for an event
exports.getUserRsvp = async (req, res) => {
  try {
    const { eventId } = req.params;

    const result = await db.query(
      'SELECT status FROM event_attendees WHERE event_id = $1 AND user_id = $2',
      [eventId, req.userId]
    );

    if (result.rows.length === 0) {
      return res.json({ status: null });
    }

    res.json({ status: result.rows[0].status });
  } catch (error) {
    console.error('Get RSVP error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get festivals calendar
exports.getFestivals = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    // Major Nepali festivals (approximate dates - would need proper calculation for lunar calendar)
    const festivals = [
      {
        name: 'Dashain',
        name_nepali: 'दशैं',
        month: 'October',
        duration: '15 days',
        description: 'The biggest and most auspicious festival in Nepal, celebrating the victory of good over evil.',
        image_url: '/festivals/dashain.jpg'
      },
      {
        name: 'Tihar',
        name_nepali: 'तिहार',
        month: 'November',
        duration: '5 days',
        description: 'Festival of lights, celebrating the bond between humans, animals, and the goddess of wealth.',
        image_url: '/festivals/tihar.jpg'
      },
      {
        name: 'Teej',
        name_nepali: 'तीज',
        month: 'August/September',
        duration: '3 days',
        description: 'Women\'s festival celebrating marital bliss and well-being of family.',
        image_url: '/festivals/teej.jpg'
      },
      {
        name: 'Holi',
        name_nepali: 'होली',
        month: 'March',
        duration: '2 days',
        description: 'Festival of colors celebrating the arrival of spring.',
        image_url: '/festivals/holi.jpg'
      },
      {
        name: 'Buddha Jayanti',
        name_nepali: 'बुद्ध जयन्ती',
        month: 'May',
        duration: '1 day',
        description: 'Celebration of Lord Buddha\'s birth.',
        image_url: '/festivals/buddha.jpg'
      },
      {
        name: 'Nepali New Year',
        name_nepali: 'नयाँ वर्ष',
        month: 'April',
        duration: '1 day',
        description: 'Beginning of the new year according to Bikram Sambat calendar.',
        image_url: '/festivals/newyear.jpg'
      }
    ];

    res.json({ festivals, year });
  } catch (error) {
    console.error('Get festivals error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
