import { query } from '../config/database.js';

export class Service {
  static async create(serviceData) {
    const { businessId, serviceName, description, price, duration } = serviceData;
    
    const result = await query(
      `INSERT INTO services (business_id, service_name, description, price, duration) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [businessId, serviceName, description, price, duration]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await query(
      'SELECT * FROM services WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async findByBusinessId(businessId) {
    const result = await query(
      'SELECT * FROM services WHERE business_id = $1 AND is_active = true ORDER BY created_at DESC',
      [businessId]
    );
    return result.rows;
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
      `UPDATE services SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  static async delete(id) {
    await query('UPDATE services SET is_active = false WHERE id = $1', [id]);
  }

  static async hardDelete(id) {
    await query('DELETE FROM services WHERE id = $1', [id]);
  }

  static async countByBusinessId(businessId) {
    const result = await query(
      'SELECT COUNT(*) as count FROM services WHERE business_id = $1 AND is_active = true',
      [businessId]
    );
    return parseInt(result.rows[0].count);
  }
}
