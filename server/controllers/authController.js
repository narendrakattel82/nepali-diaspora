const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { generateToken } = require('../middleware/auth');
const db = require('../config/database');
const emailService = require('../services/emailService');

// Register new user
exports.register = async (req, res) => {
  try {
    const {
      email,
      phone,
      password,
      username,
      full_name,
      current_country,
      current_city,
      nepal_province,
      nepal_district,
      profession
    } = req.body;

    // Validate required fields
    if (!email || !password || !username || !full_name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Check if user already exists
    const existingUser = await db.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Email or username already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Generate verification token
    const verification_token = crypto.randomBytes(32).toString('hex');
    const verification_token_expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    const result = await db.query(
      `INSERT INTO users (
        email, phone, password_hash, username, full_name,
        current_country, current_city, nepal_province, nepal_district, profession,
        email_verified, verification_token, verification_token_expires
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, false, $11, $12)
      RETURNING id, email, username, full_name, created_at`,
      [email, phone, password_hash, username, full_name,
       current_country, current_city, nepal_province, nepal_district, profession,
       verification_token, verification_token_expires]
    );

    const user = result.rows[0];

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, username, verification_token);
    } catch (emailError) {
      console.error('Verification email error:', emailError);
      // Don't fail registration if email fails
    }

    // Generate JWT token (user can still login but will be prompted to verify)
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Registration successful! Please check your email to verify your account.',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        full_name: user.full_name,
        email_verified: false,
        created_at: user.created_at
      },
      emailSent: true
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find user
    const result = await db.query(
      `SELECT id, email, username, full_name, password_hash, avatar_url,
        current_country, current_city, is_verified, is_moderator, is_admin, email_verified
       FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last active
    await db.query('UPDATE users SET last_active = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        full_name: user.full_name,
        avatar_url: user.avatar_url,
        current_country: user.current_country,
        current_city: user.current_city,
        is_verified: user.is_verified,
        is_moderator: user.is_moderator,
        is_admin: user.is_admin,
        email_verified: user.email_verified
      }
    });
        
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, email, username, full_name, avatar_url, bio,
        current_country, current_city, nepal_province, nepal_district,
        profession, interests, language_preference, email_notifications,
        push_notifications, privacy_level, show_on_map, is_verified,
        is_moderator, is_admin, joined_at, last_active
       FROM users WHERE id = $1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      full_name,
      bio,
      avatar_url,
      current_country,
      current_city,
      nepal_province,
      nepal_district,
      profession,
      interests,
      language_preference,
      email_notifications,
      push_notifications,
      privacy_level,
      show_on_map
    } = req.body;

    const result = await db.query(
      `UPDATE users SET
        full_name = COALESCE($1, full_name),
        bio = COALESCE($2, bio),
        avatar_url = COALESCE($3, avatar_url),
        current_country = COALESCE($4, current_country),
        current_city = COALESCE($5, current_city),
        nepal_province = COALESCE($6, nepal_province),
        nepal_district = COALESCE($7, nepal_district),
        profession = COALESCE($8, profession),
        interests = COALESCE($9, interests),
        language_preference = COALESCE($10, language_preference),
        email_notifications = COALESCE($11, email_notifications),
        push_notifications = COALESCE($12, push_notifications),
        privacy_level = COALESCE($13, privacy_level),
        show_on_map = COALESCE($14, show_on_map)
       WHERE id = $15
       RETURNING *`,
      [full_name, bio, avatar_url, current_country, current_city,
       nepal_province, nepal_district, profession, interests,
       language_preference, email_notifications, push_notifications,
       privacy_level, show_on_map, req.userId]
    );

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Verify email
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({ error: 'Verification token required' });
    }

    // Find user with this token
    const result = await db.query(
      `SELECT id, email, username, verification_token_expires, email_verified
       FROM users 
       WHERE verification_token = $1`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid verification token' });
    }

    const user = result.rows[0];

    // Check if already verified
    if (user.email_verified) {
      return res.status(200).json({ 
        message: 'Email already verified',
        alreadyVerified: true 
      });
    }

    // Check if token expired
    if (new Date() > new Date(user.verification_token_expires)) {
      return res.status(400).json({ 
        error: 'Verification token expired. Please request a new one.',
        expired: true
      });
    }

    // Verify the email
    await db.query(
      `UPDATE users 
       SET email_verified = true,
           verification_token = NULL,
           verification_token_expires = NULL
       WHERE id = $1`,
      [user.id]
    );

    res.json({
      message: 'Email verified successfully! You can now access all features.',
      success: true
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: 'Server error during verification' });
  }
};

// Resend verification email
exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email required' });
    }

    // Find user
    const result = await db.query(
      'SELECT id, email, username, email_verified FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    // Check if already verified
    if (user.email_verified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Generate new verification token
    const verification_token = crypto.randomBytes(32).toString('hex');
    const verification_token_expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Update user with new token
    await db.query(
      `UPDATE users 
       SET verification_token = $1,
           verification_token_expires = $2
       WHERE id = $3`,
      [verification_token, verification_token_expires, user.id]
    );

    // Send verification email
    try {
      await emailService.sendVerificationEmail(user.email, user.username, verification_token);
    } catch (emailError) {
      console.error('Verification email error:', emailError);
      return res.status(500).json({ error: 'Failed to send verification email' });
    }

    res.json({
      message: 'Verification email sent! Please check your inbox.',
      emailSent: true
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
