const db = require('../config/database');

// Get all marketplace listings
exports.getListings = async (req, res) => {
  try {
    const { 
      category, 
      subcategory, 
      country, 
      city, 
      search,
      min_price,
      max_price,
      status = 'active',
      page = 1, 
      limit = 20 
    } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = [];
    let params = [];
    let paramCount = 0;

    // Always filter by status
    paramCount++;
    whereConditions.push(`m.status = $${paramCount}`);
    params.push(status);

    if (category) {
      paramCount++;
      whereConditions.push(`m.category = $${paramCount}`);
      params.push(category);
    }

    if (subcategory) {
      paramCount++;
      whereConditions.push(`m.subcategory = $${paramCount}`);
      params.push(subcategory);
    }

    if (country) {
      paramCount++;
      whereConditions.push(`m.country = $${paramCount}`);
      params.push(country);
    }

    if (city) {
      paramCount++;
      whereConditions.push(`m.city ILIKE $${paramCount}`);
      params.push(`%${city}%`);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(m.title ILIKE $${paramCount} OR m.description ILIKE $${paramCount})`);
      params.push(`%${search}%`);
    }

    if (min_price) {
      paramCount++;
      whereConditions.push(`m.price >= $${paramCount}`);
      params.push(min_price);
    }

    if (max_price) {
      paramCount++;
      whereConditions.push(`m.price <= $${paramCount}`);
      params.push(max_price);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    const result = await db.query(`
      SELECT 
        m.*,
        u.username as seller_username,
        u.full_name as seller_name,
        u.avatar_url as seller_avatar
      FROM marketplace_listings m
      JOIN users u ON m.seller_id = u.id
      ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...params, limit, offset]);

    const countResult = await db.query(`
      SELECT COUNT(*) FROM marketplace_listings m ${whereClause}
    `, params);

    res.json({
      listings: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get single listing
exports.getListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    const result = await db.query(`
      SELECT 
        m.*,
        u.username as seller_username,
        u.full_name as seller_name,
        u.avatar_url as seller_avatar,
        u.email as seller_email
      FROM marketplace_listings m
      JOIN users u ON m.seller_id = u.id
      WHERE m.id = $1
    `, [listingId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    // Increment view count
    await db.query(
      'UPDATE marketplace_listings SET view_count = view_count + 1 WHERE id = $1',
      [listingId]
    );

    res.json({ listing: result.rows[0] });
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create listing
exports.createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      subcategory,
      price,
      currency,
      location,
      country,
      city,
      images,
      contact_email,
      contact_phone
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Set expiration to 60 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 60);

    const result = await db.query(`
      INSERT INTO marketplace_listings (
        seller_id, title, description, category, subcategory,
        price, currency, location, country, city, images,
        contact_email, contact_phone, expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `, [
      req.userId, title, description, category, subcategory,
      price, currency || 'USD', location, country, city, images || [],
      contact_email, contact_phone, expiresAt
    ]);

    res.status(201).json({
      message: 'Listing created successfully',
      listing: result.rows[0]
    });
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update listing
exports.updateListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    const {
      title,
      description,
      category,
      subcategory,
      price,
      currency,
      location,
      country,
      city,
      images,
      contact_email,
      contact_phone,
      status
    } = req.body;

    // Check if user is listing owner
    const listingCheck = await db.query(
      'SELECT seller_id FROM marketplace_listings WHERE id = $1',
      [listingId]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listingCheck.rows[0].seller_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this listing' });
    }

    const result = await db.query(`
      UPDATE marketplace_listings SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        subcategory = COALESCE($4, subcategory),
        price = COALESCE($5, price),
        currency = COALESCE($6, currency),
        location = COALESCE($7, location),
        country = COALESCE($8, country),
        city = COALESCE($9, city),
        images = COALESCE($10, images),
        contact_email = COALESCE($11, contact_email),
        contact_phone = COALESCE($12, contact_phone),
        status = COALESCE($13, status)
      WHERE id = $14
      RETURNING *
    `, [
      title, description, category, subcategory, price, currency,
      location, country, city, images, contact_email, contact_phone,
      status, listingId
    ]);

    res.json({
      message: 'Listing updated successfully',
      listing: result.rows[0]
    });
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete listing
exports.deleteListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    // Check if user is listing owner
    const listingCheck = await db.query(
      'SELECT seller_id FROM marketplace_listings WHERE id = $1',
      [listingId]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listingCheck.rows[0].seller_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this listing' });
    }

    await db.query('DELETE FROM marketplace_listings WHERE id = $1', [listingId]);

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark listing as sold
exports.markAsSold = async (req, res) => {
  try {
    const { listingId } = req.params;

    // Check if user is listing owner
    const listingCheck = await db.query(
      'SELECT seller_id FROM marketplace_listings WHERE id = $1',
      [listingId]
    );

    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listingCheck.rows[0].seller_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this listing' });
    }

    await db.query(
      "UPDATE marketplace_listings SET status = 'sold' WHERE id = $1",
      [listingId]
    );

    res.json({ message: 'Listing marked as sold' });
  } catch (error) {
    console.error('Mark as sold error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's listings
exports.getUserListings = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status = 'active' } = req.query;

    const result = await db.query(`
      SELECT 
        m.*,
        u.username as seller_username,
        u.full_name as seller_name
      FROM marketplace_listings m
      JOIN users u ON m.seller_id = u.id
      WHERE m.seller_id = $1 AND m.status = $2
      ORDER BY m.created_at DESC
    `, [userId, status]);

    res.json({ listings: result.rows });
  } catch (error) {
    console.error('Get user listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get marketplace statistics
exports.getStats = async (req, res) => {
  try {
    const activeListings = await db.query(
      "SELECT COUNT(*) FROM marketplace_listings WHERE status = 'active'"
    );

    const totalViews = await db.query(
      'SELECT SUM(view_count) FROM marketplace_listings'
    );

    const categoryCounts = await db.query(`
      SELECT category, COUNT(*) as count
      FROM marketplace_listings
      WHERE status = 'active'
      GROUP BY category
      ORDER BY count DESC
    `);

    res.json({
      activeListings: parseInt(activeListings.rows[0].count),
      totalViews: parseInt(totalViews.rows[0].sum || 0),
      categoryCounts: categoryCounts.rows
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's own listings
exports.getMyListings = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'm.seller_id = $1';
    let params = [req.userId];
    
    if (status) {
      whereClause += ' AND m.status = $2';
      params.push(status);
    }

    const result = await db.query(`
      SELECT 
        m.*,
        u.username as seller_username,
        u.full_name as seller_name,
        u.avatar_url as seller_avatar
      FROM marketplace_listings m
      JOIN users u ON m.seller_id = u.id
      WHERE ${whereClause}
      ORDER BY m.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const countResult = await db.query(`
      SELECT COUNT(*) FROM marketplace_listings m WHERE ${whereClause}
    `, params);

    res.json({
      listings: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get my listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
