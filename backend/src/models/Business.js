import { query } from '../config/database.js';

export class Business {
  static async create(businessData) {
    const {
      userId,
      businessName,
      category,
      city,
      phone,
      whatsappNumber,
      address,
      websiteSlug,
      logoUrl,
      tagline,
      aboutUs,
      description,
    } = businessData;

    const result = await query(
      `INSERT INTO businesses 
       (user_id, business_name, category, city, phone, whatsapp_number, address, 
        website_slug, logo_url, tagline, about_us, description) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
       RETURNING *`,
      [userId, businessName, category, city, phone, whatsappNumber, address, 
       websiteSlug, logoUrl, tagline, aboutUs, description]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await query(
      'SELECT * FROM businesses WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async findByUserId(userId) {
    const result = await query(
      'SELECT * FROM businesses WHERE user_id = $1',
      [userId]
    );
    return result.rows;
  }

  static async findBySlug(slug) {
    const result = await query(
      'SELECT * FROM businesses WHERE website_slug = $1',
      [slug]
    );
    return result.rows[0];
  }

  static async update(id, updates) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      return null;
    }

    values.push(id);
    const result = await query(
      `UPDATE businesses SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id) {
    await query('DELETE FROM businesses WHERE id = $1', [id]);
  }

  static async checkSlugAvailable(slug) {
    const result = await query(
      'SELECT id FROM businesses WHERE website_slug = $1',
      [slug]
    );
    return result.rows.length === 0;
  }

  static async getAll(limit = 50, offset = 0, filters = {}) {
    let queryText = 'SELECT b.*, u.email as user_email FROM businesses b JOIN users u ON b.user_id = u.id';
    const conditions = [];
    const values = [];
    let paramCount = 1;

    if (filters.category) {
      conditions.push(`b.category = $${paramCount}`);
      values.push(filters.category);
      paramCount++;
    }

    if (filters.plan) {
      conditions.push(`b.plan = $${paramCount}`);
      values.push(filters.plan);
      paramCount++;
    }

    if (filters.is_active !== undefined) {
      conditions.push(`b.is_active = $${paramCount}`);
      values.push(filters.is_active);
      paramCount++;
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ` ORDER BY b.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    values.push(limit, offset);

    const result = await query(queryText, values);
    return result.rows;
  }

  static async count(filters = {}) {
    let queryText = 'SELECT COUNT(*) as count FROM businesses';
    const conditions = [];
    const values = [];
    let paramCount = 1;

    if (filters.category) {
      conditions.push(`category = $${paramCount}`);
      values.push(filters.category);
      paramCount++;
    }

    if (filters.plan) {
      conditions.push(`plan = $${paramCount}`);
      values.push(filters.plan);
      paramCount++;
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await query(queryText, values);
    return parseInt(result.rows[0].count);
  }

  static async toggleStatus(id) {
    const result = await query(
      'UPDATE businesses SET is_active = NOT is_active WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }
}
