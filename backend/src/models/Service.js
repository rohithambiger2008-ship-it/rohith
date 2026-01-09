import pool from '../config/database.js';

const serviceModel = {
  async create({ businessId, serviceName, description, price, duration }) {
    const result = await pool.query(
      `INSERT INTO services (business_id, service_name, description, price, duration)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [businessId, serviceName, description, price, duration]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT * FROM services WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async findByBusinessId(businessId) {
    const result = await pool.query(
      `SELECT * FROM services WHERE business_id = $1 ORDER BY created_at ASC`,
      [businessId]
    );
    return result.rows;
  },

  async update(id, updates) {
    const { serviceName, description, price, duration } = updates;
    const result = await pool.query(
      `UPDATE services SET 
        service_name = COALESCE($2, service_name),
        description = COALESCE($3, description),
        price = COALESCE($4, price),
        duration = COALESCE($5, duration),
        updated_at = NOW()
       WHERE id = $1 
       RETURNING *`,
      [id, serviceName, description, price, duration]
    );
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query(
      `DELETE FROM services WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  },

  async countByBusinessId(businessId) {
    const result = await pool.query(
      `SELECT COUNT(*) as count FROM services WHERE business_id = $1`,
      [businessId]
    );
    return parseInt(result.rows[0].count, 10);
  },

  async getServiceWithBusiness(serviceId) {
    const result = await pool.query(
      `SELECT s.*, b.business_name, b.whatsapp_number, b.phone 
       FROM services s
       JOIN businesses b ON s.business_id = b.id
       WHERE s.id = $1`,
      [serviceId]
    );
    return result.rows[0];
  },
};

export default serviceModel;
