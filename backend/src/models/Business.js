import pool from '../config/database.js';
import slugify from 'slugify';

const businessModel = {
  async create({ userId, businessName, category, city, phone, whatsappNumber, address, logoUrl, websiteSlug, tagline, aboutUs, description }) {
    const result = await pool.query(
      `INSERT INTO businesses (
        user_id, business_name, category, city, phone, whatsapp_number, 
        address, logo_url, website_slug, tagline, about_us, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [userId, businessName, category, city, phone, whatsappNumber, address, logoUrl, websiteSlug, tagline, aboutUs, description]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT * FROM businesses WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async findByUserId(userId) {
    const result = await pool.query(
      `SELECT * FROM businesses WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async findBySlug(slug) {
    const result = await pool.query(
      `SELECT b.*, u.email as user_email 
       FROM businesses b 
       JOIN users u ON b.user_id = u.id 
       WHERE b.website_slug = $1`,
      [slug]
    );
    return result.rows[0];
  },

  async update(id, updates) {
    const { businessName, category, city, phone, whatsappNumber, address, logoUrl, tagline, aboutUs, description } = updates;
    const result = await pool.query(
      `UPDATE businesses SET 
        business_name = COALESCE($2, business_name),
        category = COALESCE($3, category),
        city = COALESCE($4, city),
        phone = COALESCE($5, phone),
        whatsapp_number = COALESCE($6, whatsapp_number),
        address = COALESCE($7, address),
        logo_url = COALESCE($8, logo_url),
        tagline = COALESCE($9, tagline),
        about_us = COALESCE($10, about_us),
        description = COALESCE($11, description),
        updated_at = NOW()
       WHERE id = $1 
       RETURNING *`,
      [id, businessName, category, city, phone, whatsappNumber, address, logoUrl, tagline, aboutUs, description]
    );
    return result.rows[0];
  },

  async updatePlan(id, plan) {
    const result = await pool.query(
      `UPDATE businesses SET plan = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, plan]
    );
    return result.rows[0];
  },

  async checkSlugExists(slug) {
    const result = await pool.query(
      `SELECT id, business_name FROM businesses WHERE website_slug = $1`,
      [slug]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query(`DELETE FROM businesses WHERE id = $1`, [id]);
  },

  async getAll(filters = {}) {
    let query = `
      SELECT b.*, u.email as user_email, s.plan as subscription_plan, s.status as subscription_status
      FROM businesses b
      JOIN users u ON b.user_id = u.id
      LEFT JOIN subscriptions s ON b.id = s.business_id AND s.status = 'active'
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (filters.category) {
      query += ` AND b.category = $${paramIndex++}`;
      params.push(filters.category);
    }
    if (filters.city) {
      query += ` AND b.city ILIKE $${paramIndex++}`;
      params.push(`%${filters.city}%`);
    }
    if (filters.plan) {
      query += ` AND b.plan = $${paramIndex++}`;
      params.push(filters.plan);
    }
    if (filters.active !== undefined) {
      query += ` AND b.is_active = $${paramIndex++}`;
      params.push(filters.active);
    }

    query += ` ORDER BY b.created_at DESC`;

    const result = await pool.query(query, params);
    return result.rows;
  },

  async toggleStatus(id, isActive) {
    const result = await pool.query(
      `UPDATE businesses SET is_active = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, isActive]
    );
    return result.rows[0];
  },
};

export default businessModel;
