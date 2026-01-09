import pool from '../config/database.js';

const analyticsModel = {
  async create({ businessId, pageViews = 0, whatsappClicks = 0, date = new Date().toISOString().split('T')[0] }) {
    const result = await pool.query(
      `INSERT INTO analytics (business_id, page_views, whatsapp_clicks, date)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (business_id, date) 
       DO UPDATE SET page_views = analytics.page_views + EXCLUDED.page_views,
                     whatsapp_clicks = analytics.whatsapp_clicks + EXCLUDED.whatsapp_clicks
       RETURNING *`,
      [businessId, pageViews, whatsappClicks, date]
    );
    return result.rows[0];
  },

  async findByBusinessIdAndDate(businessId, date) {
    const result = await pool.query(
      `SELECT * FROM analytics WHERE business_id = $1 AND date = $2`,
      [businessId, date]
    );
    return result.rows[0];
  },

  async findByBusinessId(businessId, days = 30) {
    const result = await pool.query(
      `SELECT * FROM analytics 
       WHERE business_id = $1 
       AND date >= NOW() - INTERVAL '${days} days'
       ORDER BY date ASC`,
      [businessId]
    );
    return result.rows;
  },

  async incrementPageViews(businessId, date = new Date().toISOString().split('T')[0]) {
    const result = await pool.query(
      `INSERT INTO analytics (business_id, page_views, date)
       VALUES ($1, 1, $2)
       ON CONFLICT (business_id, date) 
       DO UPDATE SET page_views = analytics.page_views + 1
       RETURNING *`,
      [businessId, date]
    );
    return result.rows[0];
  },

  async incrementWhatsAppClicks(businessId, date = new Date().toISOString().split('T')[0]) {
    const result = await pool.query(
      `INSERT INTO analytics (business_id, whatsapp_clicks, date)
       VALUES ($1, 1, $2)
       ON CONFLICT (business_id, date) 
       DO UPDATE SET whatsapp_clicks = analytics.whatsapp_clicks + 1
       RETURNING *`,
      [businessId, date]
    );
    return result.rows[0];
  },

  async getTotalViews(businessId) {
    const result = await pool.query(
      `SELECT COALESCE(SUM(page_views), 0) as total_views FROM analytics WHERE business_id = $1`,
      [businessId]
    );
    return parseInt(result.rows[0].total_views, 10);
  },

  async getTotalClicks(businessId) {
    const result = await pool.query(
      `SELECT COALESCE(SUM(whatsapp_clicks), 0) as total_clicks FROM analytics WHERE business_id = $1`,
      [businessId]
    );
    return parseInt(result.rows[0].total_clicks, 10);
  },

  async getDailyBreakdown(businessId, days = 30) {
    const result = await pool.query(
      `SELECT date, page_views, whatsapp_clicks FROM analytics 
       WHERE business_id = $1 AND date >= NOW() - INTERVAL '${days} days'
       ORDER BY date ASC`,
      [businessId]
    );
    return result.rows;
  },

  async getPlatformStats() {
    const result = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM businesses) as total_businesses,
        (SELECT COUNT(*) FROM businesses WHERE plan = 'pro') as pro_businesses,
        (SELECT COALESCE(SUM(page_views), 0) FROM analytics) as total_page_views,
        (SELECT COALESCE(SUM(whatsapp_clicks), 0) FROM analytics) as total_whatsapp_clicks,
        (SELECT COUNT(*) FROM subscriptions WHERE status = 'active' AND plan_type = 'pro') as active_pro_subscriptions
    `);
    return result.rows[0];
  },
};

export default analyticsModel;
