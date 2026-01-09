import { query } from '../config/database.js';

export class Subscription {
  static async create(subscriptionData) {
    const {
      businessId,
      planType,
      razorpaySubscriptionId,
      razorpayOrderId,
      razorpayPaymentId,
      startDate,
      endDate,
      amount,
      status = 'active',
    } = subscriptionData;

    const result = await query(
      `INSERT INTO subscriptions 
       (business_id, plan_type, razorpay_subscription_id, razorpay_order_id, 
        razorpay_payment_id, start_date, end_date, amount, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [businessId, planType, razorpaySubscriptionId, razorpayOrderId, 
       razorpayPaymentId, startDate, endDate, amount, status]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await query(
      'SELECT * FROM subscriptions WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async findByBusinessId(businessId) {
    const result = await query(
      'SELECT * FROM subscriptions WHERE business_id = $1 ORDER BY created_at DESC',
      [businessId]
    );
    return result.rows;
  }

  static async getActiveSubscription(businessId) {
    const result = await query(
      `SELECT * FROM subscriptions 
       WHERE business_id = $1 AND status = 'active' 
       AND (end_date IS NULL OR end_date > CURRENT_TIMESTAMP)
       ORDER BY created_at DESC LIMIT 1`,
      [businessId]
    );
    return result.rows[0];
  }

  static async updateStatus(id, status) {
    const result = await query(
      'UPDATE subscriptions SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    return result.rows[0];
  }

  static async cancel(id) {
    const result = await query(
      'UPDATE subscriptions SET status = $1 WHERE id = $2 RETURNING *',
      ['cancelled', id]
    );
    return result.rows[0];
  }

  static async getTotalRevenue() {
    const result = await query(
      `SELECT COALESCE(SUM(amount), 0) as total_revenue 
       FROM subscriptions WHERE status = 'active'`
    );
    return parseFloat(result.rows[0].total_revenue);
  }

  static async getRevenueByMonth() {
    const result = await query(
      `SELECT 
        DATE_TRUNC('month', created_at) as month,
        SUM(amount) as revenue,
        COUNT(*) as count
       FROM subscriptions 
       WHERE status = 'active'
       GROUP BY DATE_TRUNC('month', created_at)
       ORDER BY month DESC
       LIMIT 12`
    );
    return result.rows;
  }
}
