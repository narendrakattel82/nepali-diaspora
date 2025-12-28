const db = require('../config/database');

// Get all job postings
exports.getJobs = async (req, res) => {
  try {
    const { 
      job_type,
      country,
      city,
      is_remote,
      search,
      company,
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
    whereConditions.push(`j.status = $${paramCount}`);
    params.push(status);

    if (job_type) {
      paramCount++;
      whereConditions.push(`j.job_type = $${paramCount}`);
      params.push(job_type);
    }

    if (country) {
      paramCount++;
      whereConditions.push(`j.country = $${paramCount}`);
      params.push(country);
    }

    if (city) {
      paramCount++;
      whereConditions.push(`j.city ILIKE $${paramCount}`);
      params.push(`%${city}%`);
    }

    if (is_remote === 'true') {
      whereConditions.push('j.is_remote = true');
    }

    if (company) {
      paramCount++;
      whereConditions.push(`j.company ILIKE $${paramCount}`);
      params.push(`%${company}%`);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(j.title ILIKE $${paramCount} OR j.description ILIKE $${paramCount} OR j.requirements ILIKE $${paramCount})`);
      params.push(`%${search}%`);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    const result = await db.query(`
      SELECT 
        j.*,
        u.username as poster_username,
        u.full_name as poster_name,
        u.avatar_url as poster_avatar,
        u.profession as poster_profession
      FROM jobs j
      JOIN users u ON j.poster_id = u.id
      ${whereClause}
      ORDER BY j.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `, [...params, limit, offset]);

    const countResult = await db.query(`
      SELECT COUNT(*) FROM jobs j ${whereClause}
    `, params);

    res.json({
      jobs: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get single job posting
exports.getJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const result = await db.query(`
      SELECT 
        j.*,
        u.username as poster_username,
        u.full_name as poster_name,
        u.avatar_url as poster_avatar,
        u.profession as poster_profession,
        u.email as poster_email
      FROM jobs j
      JOIN users u ON j.poster_id = u.id
      WHERE j.id = $1
    `, [jobId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Increment view count
    await db.query(
      'UPDATE jobs SET view_count = view_count + 1 WHERE id = $1',
      [jobId]
    );

    res.json({ job: result.rows[0] });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create job posting
exports.createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      description,
      job_type,
      location,
      country,
      is_remote,
      salary_range,
      requirements,
      application_url,
      contact_email
    } = req.body;

    if (!title || !description || !job_type) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Set expiration to 90 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 90);

    const result = await db.query(`
      INSERT INTO jobs (
        poster_id, title, company, description, job_type,
        location, country, is_remote, salary_range, requirements,
        application_url, contact_email, expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `, [
      req.userId, title, company, description, job_type,
      location, country, is_remote || false, salary_range, requirements,
      application_url, contact_email, expiresAt
    ]);

    res.status(201).json({
      message: 'Job posted successfully',
      job: result.rows[0]
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update job posting
exports.updateJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const {
      title,
      company,
      description,
      job_type,
      location,
      country,
      is_remote,
      salary_range,
      requirements,
      application_url,
      contact_email,
      status
    } = req.body;

    // Check if user is job poster
    const jobCheck = await db.query(
      'SELECT poster_id FROM jobs WHERE id = $1',
      [jobId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (jobCheck.rows[0].poster_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }

    const result = await db.query(`
      UPDATE jobs SET
        title = COALESCE($1, title),
        company = COALESCE($2, company),
        description = COALESCE($3, description),
        job_type = COALESCE($4, job_type),
        location = COALESCE($5, location),
        country = COALESCE($6, country),
        is_remote = COALESCE($7, is_remote),
        salary_range = COALESCE($8, salary_range),
        requirements = COALESCE($9, requirements),
        application_url = COALESCE($10, application_url),
        contact_email = COALESCE($11, contact_email),
        status = COALESCE($12, status)
      WHERE id = $13
      RETURNING *
    `, [
      title, company, description, job_type, location, country,
      is_remote, salary_range, requirements, application_url,
      contact_email, status, jobId
    ]);

    res.json({
      message: 'Job updated successfully',
      job: result.rows[0]
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete job posting
exports.deleteJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if user is job poster
    const jobCheck = await db.query(
      'SELECT poster_id FROM jobs WHERE id = $1',
      [jobId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (jobCheck.rows[0].poster_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this job' });
    }

    await db.query('DELETE FROM jobs WHERE id = $1', [jobId]);

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Mark job as filled
exports.markAsFilled = async (req, res) => {
  try {
    const { jobId } = req.params;

    // Check if user is job poster
    const jobCheck = await db.query(
      'SELECT poster_id FROM jobs WHERE id = $1',
      [jobId]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (jobCheck.rows[0].poster_id !== req.userId) {
      return res.status(403).json({ error: 'Not authorized to update this job' });
    }

    await db.query(
      "UPDATE jobs SET status = 'filled' WHERE id = $1",
      [jobId]
    );

    res.json({ message: 'Job marked as filled' });
  } catch (error) {
    console.error('Mark as filled error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's job postings
exports.getUserJobs = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status = 'active' } = req.query;

    const result = await db.query(`
      SELECT 
        j.*,
        u.username as poster_username,
        u.full_name as poster_name
      FROM jobs j
      JOIN users u ON j.poster_id = u.id
      WHERE j.poster_id = $1 AND j.status = $2
      ORDER BY j.created_at DESC
    `, [userId, status]);

    res.json({ jobs: result.rows });
  } catch (error) {
    console.error('Get user jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get current user's own job postings
exports.getMyJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'j.poster_id = $1';
    let params = [req.userId];
    
    if (status) {
      whereClause += ' AND j.status = $2';
      params.push(status);
    }

    const result = await db.query(`
      SELECT 
        j.*,
        u.username as poster_username,
        u.full_name as poster_name,
        u.avatar_url as poster_avatar
      FROM jobs j
      JOIN users u ON j.poster_id = u.id
      WHERE ${whereClause}
      ORDER BY j.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const countResult = await db.query(`
      SELECT COUNT(*) FROM jobs j WHERE ${whereClause}
    `, params);

    res.json({
      jobs: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      totalPages: Math.ceil(countResult.rows[0].count / limit)
    });
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get job board statistics
exports.getStats = async (req, res) => {
  try {
    const activeJobs = await db.query(
      "SELECT COUNT(*) FROM jobs WHERE status = 'active'"
    );

    const totalViews = await db.query(
      'SELECT SUM(view_count) FROM jobs'
    );

    const jobTypeCounts = await db.query(`
      SELECT job_type, COUNT(*) as count
      FROM jobs
      WHERE status = 'active'
      GROUP BY job_type
      ORDER BY count DESC
    `);

    const remoteJobs = await db.query(
      "SELECT COUNT(*) FROM jobs WHERE status = 'active' AND is_remote = true"
    );

    const topCountries = await db.query(`
      SELECT country, COUNT(*) as count
      FROM jobs
      WHERE status = 'active' AND country IS NOT NULL
      GROUP BY country
      ORDER BY count DESC
      LIMIT 5
    `);

    res.json({
      activeJobs: parseInt(activeJobs.rows[0].count),
      totalViews: parseInt(totalViews.rows[0].sum || 0),
      remoteJobs: parseInt(remoteJobs.rows[0].count),
      jobTypeCounts: jobTypeCounts.rows,
      topCountries: topCountries.rows
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get featured/recommended jobs (could be based on user profile)
exports.getFeaturedJobs = async (req, res) => {
  try {
    // For now, just return most recent jobs
    // In production, this could use ML or user preferences
    const result = await db.query(`
      SELECT 
        j.*,
        u.username as poster_username,
        u.full_name as poster_name,
        u.avatar_url as poster_avatar
      FROM jobs j
      JOIN users u ON j.poster_id = u.id
      WHERE j.status = 'active'
      ORDER BY j.created_at DESC
      LIMIT 5
    `);

    res.json({ jobs: result.rows });
  } catch (error) {
    console.error('Get featured jobs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
