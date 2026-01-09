import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

const userModel = {
  async create({ email, password }) {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash) 
       VALUES ($1, $2) 
       RETURNING id, email, created_at, updated_at`,
      [email, passwordHash]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT id, email, created_at, updated_at FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  async updatePassword(id, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const result = await pool.query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() 
       WHERE id = $2 
       RETURNING id, email, updated_at`,
      [passwordHash, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    await pool.query(`DELETE FROM users WHERE id = $1`, [id]);
  },
};

export default userModel;
