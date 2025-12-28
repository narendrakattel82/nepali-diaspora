const db = require('../config/database');
const notificationController = require('./notificationController');

// Get all categories
exports.getCategories = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT * FROM categories 
      ORDER BY display_order ASC, name ASC
    `);
    res.json({ categories: result.rows });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get threads by category
exports.getThreads = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { sort = 'hot', page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let orderBy;
    switch (sort) {
      case 'new':
        orderBy = 'created_at DESC';
        break;
      case 'top':
        orderBy = 'upvote_count DESC, created_at DESC';
        break;
      case 'hot':
      default:
        orderBy = 'last_activity DESC';
    }

    const result = await db.query(`
      SELECT 
        t.*,
        u.username as author_username,
        u.avatar_url as author_avatar,
        c.name as category_name,
        c.color as category_color
      FROM threads t
      JOIN users u ON t.author_id = u.id
      JOIN categories c ON t.category_id = c.id
      WHERE t.category_id = $1
      ORDER BY t.is_pinned DESC, ${orderBy}
      LIMIT $2 OFFSET $3
    `, [categoryId, limit, offset]);

    const countResult = await db.query(
      'SELECT COUNT(*) FROM threads WHERE category_id = $1',
      [categoryId]
    );

    res.json({
      threads: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get threads error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create new thread
exports.createThread = async (req, res) => {
  try {
    const { category_id, title, content, tags } = req.body;

    if (!category_id || !title || !content) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Create slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const result = await db.query(`
      INSERT INTO threads (category_id, author_id, title, slug, content, tags)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [category_id, req.userId, title, slug, content, tags || []]);

    // Update category post count
    await db.query(
      'UPDATE categories SET post_count = post_count + 1 WHERE id = $1',
      [category_id]
    );

    res.status(201).json({
      message: 'Thread created successfully',
      thread: result.rows[0]
    });
  } catch (error) {
    console.error('Create thread error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get single thread with posts
exports.getThread = async (req, res) => {
  try {
    const { threadId } = req.params;

    // Get thread details
    const threadResult = await db.query(`
      SELECT 
        t.*,
        u.username as author_username,
        u.avatar_url as author_avatar,
        u.full_name as author_name,
        c.name as category_name,
        c.color as category_color
      FROM threads t
      JOIN users u ON t.author_id = u.id
      JOIN categories c ON t.category_id = c.id
      WHERE t.id = $1
    `, [threadId]);

    if (threadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    // Get posts
    const postsResult = await db.query(`
      SELECT 
        p.*,
        u.username as author_username,
        u.avatar_url as author_avatar,
        u.full_name as author_name,
        u.is_verified as author_verified
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.thread_id = $1
      ORDER BY p.created_at ASC
    `, [threadId]);

    // Increment view count
    await db.query(
      'UPDATE threads SET view_count = view_count + 1 WHERE id = $1',
      [threadId]
    );

    res.json({
      thread: threadResult.rows[0],
      posts: postsResult.rows
    });
  } catch (error) {
    console.error('Get thread error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create post/reply
exports.createPost = async (req, res) => {
  try {
    const { threadId } = req.params;
    const { content, parent_post_id } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content required' });
    }

    const result = await db.query(`
      INSERT INTO posts (thread_id, author_id, content, parent_post_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [threadId, req.userId, content, parent_post_id || null]);

    // Update thread reply count and last activity
    await db.query(`
      UPDATE threads 
      SET reply_count = reply_count + 1, last_activity = CURRENT_TIMESTAMP
      WHERE id = $1
    `, [threadId]);

    // Get full post data with author info for real-time broadcast
    const fullPost = await db.query(`
      SELECT 
        p.*,
        u.username as author_username,
        u.avatar_url as author_avatar,
        u.full_name as author_name,
        u.is_verified as author_verified
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.id = $1
    `, [result.rows[0].id]);

    // Emit real-time event to all users in this thread
    const io = req.app.get('io');
    io.to(`thread-${threadId}`).emit('new-post', {
      post: fullPost.rows[0],
      threadId
    });

    // Create notifications
    try {
      // Get thread details and author
      const threadResult = await db.query(`
        SELECT t.title, t.author_id, u.username as author_username
        FROM threads t
        JOIN users u ON t.author_id = u.id
        WHERE t.id = $1
      `, [threadId]);

      const thread = threadResult.rows[0];

      // Notify thread author (if it's not the commenter)
      if (thread.author_id !== req.userId) {
        await notificationController.createNotification({
          userId: thread.author_id,
          type: 'reply',
          title: 'New reply to your thread',
          message: `${fullPost.rows[0].author_username} replied to "${thread.title}"`,
          link: `/forum/thread/${threadId}`,
          relatedUserId: req.userId,
          relatedContentType: 'post',
          relatedContentId: result.rows[0].id
        });
      }

      // If it's a reply to a comment, notify the parent comment author
      if (parent_post_id) {
        const parentResult = await db.query(
          'SELECT author_id FROM posts WHERE id = $1',
          [parent_post_id]
        );

        if (parentResult.rows.length > 0 && parentResult.rows[0].author_id !== req.userId) {
          await notificationController.createNotification({
            userId: parentResult.rows[0].author_id,
            type: 'reply',
            title: 'New reply to your comment',
            message: `${fullPost.rows[0].author_username} replied to your comment in "${thread.title}"`,
            link: `/forum/thread/${threadId}`,
            relatedUserId: req.userId,
            relatedContentType: 'post',
            relatedContentId: result.rows[0].id
          });
        }
      }

      // Detect mentions (@username) and notify mentioned users
      const mentionRegex = /@(\w+)/g;
      const mentions = [...content.matchAll(mentionRegex)].map(m => m[1]);
      
      if (mentions.length > 0) {
        const uniqueMentions = [...new Set(mentions)];
        
        for (const username of uniqueMentions) {
          const userResult = await db.query(
            'SELECT id FROM users WHERE username = $1',
            [username]
          );

          if (userResult.rows.length > 0 && userResult.rows[0].id !== req.userId) {
            await notificationController.createNotification({
              userId: userResult.rows[0].id,
              type: 'mention',
              title: 'You were mentioned',
              message: `${fullPost.rows[0].author_username} mentioned you in "${thread.title}"`,
              link: `/forum/thread/${threadId}`,
              relatedUserId: req.userId,
              relatedContentType: 'post',
              relatedContentId: result.rows[0].id
            });
          }
        }
      }
    } catch (notifError) {
      console.error('Notification error:', notifError);
      // Don't fail the post creation if notifications fail
    }

    res.status(201).json({
      message: 'Reply posted successfully',
      post: fullPost.rows[0]
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Vote on thread or post
exports.vote = async (req, res) => {
  try {
    const { targetType, targetId, voteType } = req.body;

    if (!['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({ error: 'Invalid vote type' });
    }

    if (!['thread', 'post'].includes(targetType)) {
      return res.status(400).json({ error: 'Invalid target type' });
    }

    // Check if user already voted
    const existingVote = await db.query(`
      SELECT * FROM votes 
      WHERE user_id = $1 AND ${targetType}_id = $2
    `, [req.userId, targetId]);

    let action = 'added';

    if (existingVote.rows.length > 0) {
      // Update existing vote
      const oldVote = existingVote.rows[0];
      if (oldVote.vote_type === voteType) {
        // Remove vote
        await db.query('DELETE FROM votes WHERE id = $1', [oldVote.id]);
        
        // Update count
        const countField = voteType === 'upvote' ? 'upvote_count' : 'downvote_count';
        await db.query(`
          UPDATE ${targetType}s SET ${countField} = ${countField} - 1 WHERE id = $1
        `, [targetId]);
        
        action = 'removed';
      } else {
        // Change vote
        await db.query(
          'UPDATE votes SET vote_type = $1 WHERE id = $2',
          [voteType, oldVote.id]
        );
        
        // Update counts
        const oldCountField = oldVote.vote_type === 'upvote' ? 'upvote_count' : 'downvote_count';
        const newCountField = voteType === 'upvote' ? 'upvote_count' : 'downvote_count';
        await db.query(`
          UPDATE ${targetType}s 
          SET ${oldCountField} = ${oldCountField} - 1,
              ${newCountField} = ${newCountField} + 1
          WHERE id = $1
        `, [targetId]);
        
        action = 'changed';
      }
    } else {
      // Create new vote
      await db.query(`
        INSERT INTO votes (user_id, ${targetType}_id, vote_type)
        VALUES ($1, $2, $3)
      `, [req.userId, targetId, voteType]);

      // Update count
      const countField = voteType === 'upvote' ? 'upvote_count' : 'downvote_count';
      await db.query(`
        UPDATE ${targetType}s SET ${countField} = ${countField} + 1 WHERE id = $1
      `, [targetId]);
    }

    // Get updated counts
    const updatedCounts = await db.query(`
      SELECT upvote_count, downvote_count FROM ${targetType}s WHERE id = $1
    `, [targetId]);

    // If voting on a post, get the thread ID for Socket.io room
    let threadId = targetType === 'thread' ? targetId : null;
    if (targetType === 'post') {
      const postThread = await db.query('SELECT thread_id FROM posts WHERE id = $1', [targetId]);
      threadId = postThread.rows[0]?.thread_id;
    }

    // Emit real-time event
    if (threadId) {
      const io = req.app.get('io');
      io.to(`thread-${threadId}`).emit('vote-update', {
        targetType,
        targetId,
        upvoteCount: updatedCounts.rows[0].upvote_count,
        downvoteCount: updatedCounts.rows[0].downvote_count
      });
    }

    res.json({ 
      message: `Vote ${action}`,
      upvoteCount: updatedCounts.rows[0].upvote_count,
      downvoteCount: updatedCounts.rows[0].downvote_count
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Search threads
exports.searchThreads = async (req, res) => {
  try {
    const { q, category, tags, author } = req.query;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let params = [];
    let paramCount = 0;

    if (q) {
      paramCount++;
      whereConditions.push(`(t.title ILIKE $${paramCount} OR t.content ILIKE $${paramCount})`);
      params.push(`%${q}%`);
    }

    if (category) {
      paramCount++;
      whereConditions.push(`t.category_id = $${paramCount}`);
      params.push(category);
    }

    if (tags) {
      paramCount++;
      whereConditions.push(`t.tags && $${paramCount}`);
      params.push(tags.split(','));
    }

    if (author) {
      paramCount++;
      whereConditions.push(`u.username = $${paramCount}`);
      params.push(author);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    const result = await db.query(`
      SELECT 
        t.*,
        u.username as author_username,
        u.avatar_url as author_avatar,
        c.name as category_name,
        c.color as category_color
      FROM threads t
      JOIN users u ON t.author_id = u.id
      JOIN categories c ON t.category_id = c.id
      ${whereClause}
      ORDER BY t.last_activity DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...params, limit, offset]);

    res.json({ threads: result.rows });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
