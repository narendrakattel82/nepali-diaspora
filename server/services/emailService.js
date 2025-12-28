// Email service for sending notifications
// Note: In production, use nodemailer or a service like SendGrid, AWS SES, etc.

const nodemailer = require('nodemailer');

// Create transporter (configure with your email service)
// For development, you can use a service like Mailtrap or Ethereal
const createTransporter = () => {
  // Production: Use real SMTP or service
  if (process.env.NODE_ENV === 'production') {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // Development: Use Ethereal (test account)
  // Or return null to skip emails in development
  return null;
};

const transporter = createTransporter();

// Send notification email
exports.sendNotificationEmail = async (email, username, notification) => {
  if (!transporter) {
    console.log('Email skipped (no transporter configured):', notification.title);
    return;
  }

  try {
    const mailOptions = {
      from: '"Nepali Diaspora Community" <notifications@nepalidiaspora.com>',
      to: email,
      subject: notification.title,
      html: generateEmailHTML(username, notification)
    };

    await transporter.sendMail(mailOptions);
    console.log('Notification email sent to:', email);
  } catch (error) {
    console.error('Send email error:', error);
  }
};

// Generate HTML email template
const generateEmailHTML = (username, notification) => {
  const baseURL = process.env.BASE_URL || 'http://localhost:3000';
  const notificationLink = notification.link ? `${baseURL}${notification.link}` : `${baseURL}/notifications`;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${notification.title}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f5f5f5;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #DC143C 0%, #c41230 100%);
          color: white;
          padding: 30px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
        }
        .content {
          padding: 30px;
        }
        .notification {
          background: #f8f9fa;
          border-left: 4px solid #DC143C;
          padding: 20px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .notification-title {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 10px;
          color: #DC143C;
        }
        .notification-message {
          color: #555;
          margin: 10px 0;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: #DC143C;
          color: white !important;
          text-decoration: none;
          border-radius: 6px;
          margin: 20px 0;
          font-weight: 600;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          color: #777;
          font-size: 14px;
        }
        .footer a {
          color: #DC143C;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏔️ Nepali Diaspora Community</h1>
        </div>
        
        <div class="content">
          <p>Hi ${username},</p>
          
          <div class="notification">
            <div class="notification-title">${notification.title}</div>
            <div class="notification-message">${notification.message}</div>
          </div>
          
          <center>
            <a href="${notificationLink}" class="button">View in Community</a>
          </center>
          
          <p style="color: #777; font-size: 14px; margin-top: 30px;">
            This notification was sent because you have email notifications enabled.
            You can manage your notification preferences in your account settings.
          </p>
        </div>
        
        <div class="footer">
          <p>
            <a href="${baseURL}/settings/notifications">Notification Settings</a> •
            <a href="${baseURL}">Visit Community</a>
          </p>
          <p>© ${new Date().getFullYear()} Nepali Diaspora Community. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Send email verification
exports.sendVerificationEmail = async (email, username, verificationToken) => {
  if (!transporter) {
    console.log('Verification email skipped (no transporter configured)');
    return;
  }

  try {
    const baseURL = process.env.BASE_URL || 'http://localhost:3000';
    const verificationLink = `${baseURL}/verify-email/${verificationToken}`;

    const mailOptions = {
      from: '"Nepali Diaspora Community" <noreply@nepalidiaspora.com>',
      to: email,
      subject: 'Verify Your Email - Nepali Diaspora',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f5f5f5;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 40px auto;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #DC143C 0%, #c41230 100%);
              color: white;
              padding: 40px 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0 0 10px 0;
              font-size: 28px;
            }
            .content {
              padding: 40px 30px;
            }
            .welcome {
              font-size: 20px;
              color: #DC143C;
              margin-bottom: 20px;
              font-weight: 600;
            }
            .message {
              color: #555;
              margin-bottom: 30px;
              font-size: 16px;
            }
            .button {
              display: inline-block;
              padding: 16px 40px;
              background: linear-gradient(135deg, #DC143C 0%, #c41230 100%);
              color: white !important;
              text-decoration: none;
              border-radius: 8px;
              margin: 20px 0;
              font-weight: 600;
              font-size: 16px;
              box-shadow: 0 4px 12px rgba(220, 20, 60, 0.3);
            }
            .button:hover {
              background: linear-gradient(135deg, #c41230 0%, #b01030 100%);
            }
            .alt-link {
              margin-top: 30px;
              padding-top: 30px;
              border-top: 1px solid #eee;
              color: #777;
              font-size: 14px;
            }
            .alt-link a {
              color: #DC143C;
              word-break: break-all;
            }
            .footer {
              background: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #777;
              font-size: 14px;
            }
            .footer a {
              color: #DC143C;
              text-decoration: none;
            }
            .icon {
              font-size: 48px;
              margin-bottom: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="icon">🏔️</div>
              <h1>Welcome to Nepali Diaspora!</h1>
              <p style="margin: 0; opacity: 0.9;">Connect with Nepalis worldwide</p>
            </div>
            
            <div class="content">
              <div class="welcome">नमस्ते ${username}!</div>
              
              <p class="message">
                Thank you for joining the Nepali Diaspora Community! We're excited to have you here.
              </p>
              
              <p class="message">
                To get started and access all features, please verify your email address by clicking the button below:
              </p>
              
              <center>
                <a href="${verificationLink}" class="button">Verify Email Address</a>
              </center>
              
              <p class="message" style="margin-top: 30px;">
                Once verified, you'll be able to:
              </p>
              <ul style="color: #555; line-height: 2;">
                <li>📋 Participate in community forums</li>
                <li>📅 RSVP to events and live streams</li>
                <li>🛍️ Buy and sell in the marketplace</li>
                <li>💼 Post and apply for jobs</li>
                <li>✉️ Send direct messages</li>
                <li>🔔 Receive notifications</li>
              </ul>
              
              <div class="alt-link">
                <p><strong>Button not working?</strong></p>
                <p>Copy and paste this link into your browser:</p>
                <p><a href="${verificationLink}">${verificationLink}</a></p>
              </div>
              
              <p class="message" style="margin-top: 30px; color: #999; font-size: 14px;">
                This verification link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.
              </p>
            </div>
            
            <div class="footer">
              <p>
                <a href="${baseURL}">Visit Community</a> •
                <a href="${baseURL}/resources">Get Support</a>
              </p>
              <p>© ${new Date().getFullYear()} Nepali Diaspora Community. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Verification email sent to:', email);
  } catch (error) {
    console.error('Send verification email error:', error);
    throw error;
  }
};

// Send event reminder email
exports.sendEventReminderEmail = async (email, username, event) => {
  if (!transporter) {
    console.log('Event reminder email skipped (no transporter)');
    return;
  }

  try {
    const baseURL = process.env.BASE_URL || 'http://localhost:3000';
    const eventDate = new Date(event.start_date).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const mailOptions = {
      from: '"Nepali Diaspora Events" <events@nepalidiaspora.com>',
      to: email,
      subject: `Reminder: ${event.title} is starting soon!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; background: white; }
            .header { background: #005C8C; color: white; padding: 20px; text-align: center; }
            .content { padding: 30px; }
            .event-details { background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .button { display: inline-block; padding: 12px 30px; background: #DC143C; color: white; text-decoration: none; border-radius: 6px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📅 Event Reminder</h1>
            </div>
            <div class="content">
              <p>Hi ${username},</p>
              <p>This is a reminder that the event <strong>${event.title}</strong> is starting soon!</p>
              
              <div class="event-details">
                <h2>${event.title}</h2>
                <p><strong>📅 When:</strong> ${eventDate}</p>
                ${event.is_virtual ? `<p><strong>💻 Format:</strong> Virtual Event</p>` : `<p><strong>📍 Location:</strong> ${event.city}, ${event.country}</p>`}
                ${event.stream_url ? `<p><strong>🎥 Stream:</strong> <a href="${event.stream_url}">Join Stream</a></p>` : ''}
              </div>
              
              <center>
                <a href="${baseURL}/events" class="button">View Event Details</a>
              </center>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Event reminder sent to:', email);
  } catch (error) {
    console.error('Send event reminder error:', error);
  }
};

// Send daily digest email
exports.sendDigestEmail = async (email, username, notifications) => {
  if (!transporter || notifications.length === 0) {
    return;
  }

  try {
    const baseURL = process.env.BASE_URL || 'http://localhost:3000';

    const notificationsList = notifications.map(n => `
      <div style="padding: 15px; border-bottom: 1px solid #eee;">
        <strong style="color: #DC143C;">${n.title}</strong>
        <p style="margin: 5px 0; color: #555;">${n.message}</p>
        <small style="color: #999;">${new Date(n.created_at).toLocaleString()}</small>
      </div>
    `).join('');

    const mailOptions = {
      from: '"Nepali Diaspora Community" <digest@nepalidiaspora.com>',
      to: email,
      subject: `Your Daily Digest - ${notifications.length} new notifications`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; }
            .container { max-width: 600px; margin: 0 auto; }
            .header { background: #DC143C; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📬 Your Daily Digest</h1>
            </div>
            <div class="content">
              <p>Hi ${username},</p>
              <p>Here's what happened in the community today:</p>
              ${notificationsList}
              <center style="margin-top: 30px;">
                <a href="${baseURL}/notifications" style="display: inline-block; padding: 12px 30px; background: #DC143C; color: white; text-decoration: none; border-radius: 6px;">View All Notifications</a>
              </center>
            </div>
          </div>
        </body>
        </html>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Send digest error:', error);
  }
};
