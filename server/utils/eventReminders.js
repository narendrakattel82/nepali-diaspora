// Event reminder utility
// This script should be run periodically (e.g., via cron job) to send event reminders

const db = require('../config/database');
const notificationController = require('../controllers/notificationController');

// Send reminders for events starting in 24 hours
exports.sendEventReminders = async () => {
  try {
    console.log('Checking for upcoming events...');

    // Find events starting in approximately 24 hours (23-25 hours window)
    const result = await db.query(`
      SELECT DISTINCT
        e.id,
        e.title,
        e.start_date,
        e.is_virtual,
        e.stream_url,
        e.city,
        e.country,
        ea.user_id,
        u.email,
        u.username
      FROM events e
      JOIN event_attendees ea ON e.id = ea.event_id
      JOIN users u ON ea.user_id = u.id
      WHERE ea.status = 'going'
        AND e.start_date > CURRENT_TIMESTAMP + INTERVAL '23 hours'
        AND e.start_date < CURRENT_TIMESTAMP + INTERVAL '25 hours'
        AND NOT EXISTS (
          SELECT 1 FROM notifications n
          WHERE n.user_id = ea.user_id
            AND n.related_content_id = e.id::text
            AND n.type = 'event_reminder'
            AND n.created_at > CURRENT_TIMESTAMP - INTERVAL '24 hours'
        )
    `);

    console.log(`Found ${result.rows.length} reminders to send`);

    for (const reminder of result.rows) {
      // Create notification
      await notificationController.createNotification({
        userId: reminder.user_id,
        type: 'event_reminder',
        title: 'Event starting tomorrow!',
        message: `"${reminder.title}" is starting in approximately 24 hours`,
        link: '/events',
        relatedContentType: 'event',
        relatedContentId: reminder.id
      });

      console.log(`Reminder sent to ${reminder.username} for event: ${reminder.title}`);
    }

    console.log('Event reminders completed');
  } catch (error) {
    console.error('Error sending event reminders:', error);
  }
};

// Send event update notifications
exports.notifyEventUpdate = async (eventId, updateMessage) => {
  try {
    // Get all attendees
    const result = await db.query(`
      SELECT DISTINCT
        ea.user_id,
        e.title,
        u.username
      FROM event_attendees ea
      JOIN events e ON ea.event_id = e.id
      JOIN users u ON ea.user_id = u.id
      WHERE ea.event_id = $1
        AND ea.status IN ('going', 'interested')
    `, [eventId]);

    for (const attendee of result.rows) {
      await notificationController.createNotification({
        userId: attendee.user_id,
        type: 'event_update',
        title: 'Event updated',
        message: `"${attendee.title}" has been updated: ${updateMessage}`,
        link: '/events',
        relatedContentType: 'event',
        relatedContentId: eventId
      });
    }

    console.log(`Event update notifications sent to ${result.rows.length} attendees`);
  } catch (error) {
    console.error('Error sending event update notifications:', error);
  }
};

// Run if called directly
if (require.main === module) {
  console.log('Running event reminder service...');
  exports.sendEventReminders()
    .then(() => {
      console.log('Done!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}
