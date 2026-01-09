import pool from '../config/database.js';

const subscriptionModel = {
  async create({ businessId, planType, razorpaySubscriptionId, startDate, endDate }) {
    const result = await pool.query(
      `INSERT INTO subscriptions (business_id, plan_type, razorpay_subscription_id, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING *`,
      [businessId, planType, razorpaySubscriptionId, startDate, endDate]
    );
    return result.rows[0];
  },

  async findByBusinessId(businessId) {
    const result = await pool.query(
      `SELECT * FROM subscriptions WHERE business_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [businessId]
    );
    return result.rows[0];
  },

  async findByRazorpayId(razorpaySubscriptionId) {
    const result = await pool.query(
      `SELECT * FROM subscriptions WHERE razorpay_subscription_id = $1`,
      [razorpaySubscriptionId]
    );
    return result.rows[0];
  },

  async updateStatus(id, status) {
    const result = await pool.query(
      `UPDATE subscriptions SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id, status]
    );
    return result.rows[0];
  },

  async cancel(id) {
    const result = await pool.query(
      `UPDATE subscriptions SET status = 'inactive', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  },

  async getSubscriptionHistory(businessId) {
    const result = await pool.query(
      `SELECT * FROM subscriptions WHERE business_id = $1 ORDER BY created_at DESC`,
      [businessId]
    );
    return result.rows;
  },

  async getActiveSubscription(businessId) {
    const result = await pool.query(
      `SELECT * FROM subscriptions 
       WHERE business_id = $1 AND status = 'active' 
       AND end_date >= NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [businessId]
    );
    return result.rows[0];
  },
};

export default subscriptionModel;
