const db = require('../config/database');

// Get user profile by ID
exports.getProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId; // From auth middleware (can be undefined if not authenticated)

    // Get user info
    const userResult = await db.query(`
      SELECT 
        id, username, full_name, email, avatar_url,
        bio, current_country, current_city,
        nepal_origin_district, nepal_origin_municipality,
        profession, interests, website, 
        is_verified, created_at,
        language_preference, timezone
      FROM users
      WHERE id = $1
    `, [userId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Hide email if viewing someone else's profile
    if (currentUserId !== userId) {
      delete user.email;
    }

    // Get user statistics
    const stats = await getUserStats(userId);

    // Get recent activity (last 10 items)
    const activity = await getUserActivity(userId, 10);

    res.json({
      user,
      stats,
      activity
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      full_name,
      bio,
      current_country,
      current_city,
      nepal_origin_district,
      nepal_origin_municipality,
      profession,
      interests,
      website,
      avatar_url,
      language_preference,
      timezone
    } = req.body;

    const result = await db.query(`
      UPDATE users SET
        full_name = COALESCE($1, full_name),
        bio = COALESCE($2, bio),
        current_country = COALESCE($3, current_country),
        current_city = COALESCE($4, current_city),
        nepal_origin_district = COALESCE($5, nepal_origin_district),
        nepal_origin_municipality = COALESCE($6, nepal_origin_municipality),
        profession = COALESCE($7, profession),
        interests = COALESCE($8, interests),
        website = COALESCE($9, website),
        avatar_url = COALESCE($10, avatar_url),
        language_preference = COALESCE($11, language_preference),
        timezone = COALESCE($12, timezone)
      WHERE id = $13
      RETURNING 
        id, username, full_name, email, avatar_url,
        bio, current_country, current_city,
        nepal_origin_district, nepal_origin_municipality,
        profession, interests, website,
        is_verified, created_at,
        language_preference, timezone
    `, [
      full_name, bio, current_country, current_city,
      nepal_origin_district, nepal_origin_municipality,
      profession, interests, website, avatar_url,
      language_preference, timezone, userId
    ]);

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's threads
exports.getUserThreads = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const result = await db.query(`
      SELECT 
        t.*,
        c.name as category_name,
        c.color as category_color,
        u.username as author_username,
        u.full_name as author_name
      FROM threads t
      JOIN categories c ON t.category_id = c.id
      JOIN users u ON t.author_id = u.id
      WHERE t.author_id = $1
      ORDER BY t.created_at DESC
      LIMIT $2 OFFSET $3
    `, [userId, limit, offset]);

    const countResult = await db.query(
      'SELECT COUNT(*) FROM threads WHERE author_id = $1',
      [userId]
    );

    res.json({
      threads: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get user threads error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's posts
exports.getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const result = await db.query(`
      SELECT 
        p.*,
        t.title as thread_title,
        t.id as thread_id,
        u.username as author_username,
        u.full_name as author_name
      FROM posts p
      JOIN threads t ON p.thread_id = t.id
      JOIN users u ON p.author_id = u.id
      WHERE p.author_id = $1
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `, [userId, limit, offset]);

    const countResult = await db.query(
      'SELECT COUNT(*) FROM posts WHERE author_id = $1',
      [userId]
    );

    res.json({
      posts: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Helper function to get user statistics
async function getUserStats(userId) {
  const threadsCount = await db.query(
    'SELECT COUNT(*) FROM threads WHERE author_id = $1',
    [userId]
  );

  const postsCount = await db.query(
    'SELECT COUNT(*) FROM posts WHERE author_id = $1',
    [userId]
  );

  const upvotesReceived = await db.query(`
    SELECT COUNT(*) FROM votes v
    JOIN threads t ON v.thread_id = t.id
    WHERE t.author_id = $1 AND v.vote_type = 'upvote'
    UNION ALL
    SELECT COUNT(*) FROM votes v
    JOIN posts p ON v.post_id = p.id
    WHERE p.author_id = $1 AND v.vote_type = 'upvote'
  `, [userId, userId]);

  const totalUpvotes = upvotesReceived.rows.reduce(
    (sum, row) => sum + parseInt(row.count), 
    0
  );

  const marketplaceListings = await db.query(
    "SELECT COUNT(*) FROM marketplace_listings WHERE seller_id = $1 AND status = 'active'",
    [userId]
  );

  const jobPostings = await db.query(
    "SELECT COUNT(*) FROM jobs WHERE poster_id = $1 AND status = 'active'",
    [userId]
  );

  return {
    threadsCreated: parseInt(threadsCount.rows[0].count),
    postsCreated: parseInt(postsCount.rows[0].count),
    upvotesReceived: totalUpvotes,
    marketplaceListings: parseInt(marketplaceListings.rows[0].count),
    jobPostings: parseInt(jobPostings.rows[0].count)
  };
}

// Helper function to get user activity
async function getUserActivity(userId, limit = 10) {
  const activity = [];

  // Get recent threads
  const threads = await db.query(`
    SELECT 
      'thread' as type,
      t.id,
      t.title,
      t.created_at,
      c.name as category_name
    FROM threads t
    JOIN categories c ON t.category_id = c.id
    WHERE t.author_id = $1
    ORDER BY t.created_at DESC
    LIMIT 5
  `, [userId]);

  // Get recent posts
  const posts = await db.query(`
    SELECT 
      'post' as type,
      p.id,
      p.content,
      p.created_at,
      t.title as thread_title,
      t.id as thread_id
    FROM posts p
    JOIN threads t ON p.thread_id = t.id
    WHERE p.author_id = $1
    ORDER BY p.created_at DESC
    LIMIT 5
  `, [userId]);

  // Get recent marketplace listings
  const listings = await db.query(`
    SELECT 
      'listing' as type,
      id,
      title,
      created_at
    FROM marketplace_listings
    WHERE seller_id = $1
    ORDER BY created_at DESC
    LIMIT 3
  `, [userId]);

  // Combine and sort by date
  activity.push(...threads.rows, ...posts.rows, ...listings.rows);
  activity.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return activity.slice(0, limit);
}
