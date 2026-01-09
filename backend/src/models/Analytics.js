import { query } from '../config/database.js';

export class Analytics {
  static async recordPageView(businessId, date = new Date()) {
    const dateStr = date.toISOString().split('T')[0];
    
    const result = await query(
      `INSERT INTO analytics (business_id, page_views, whatsapp_clicks, date) 
       VALUES ($1, 1, 0, $2) 
       ON CONFLICT (business_id, date) 
       DO UPDATE SET page_views = analytics.page_views + 1 
       RETURNING *`,
      [businessId, dateStr]
    );
    return result.rows[0];
  }

  static async recordWhatsAppClick(businessId, date = new Date()) {
    const dateStr = date.toISOString().split('T')[0];
    
    const result = await query(
      `INSERT INTO analytics (business_id, page_views, whatsapp_clicks, date) 
       VALUES ($1, 0, 1, $2) 
       ON CONFLICT (business_id, date) 
       DO UPDATE SET whatsapp_clicks = analytics.whatsapp_clicks + 1 
       RETURNING *`,
      [businessId, dateStr]
    );
    return result.rows[0];
  }

  static async getByBusinessId(businessId, days = 30) {
    const result = await query(
      `SELECT * FROM analytics 
       WHERE business_id = $1 AND date >= CURRENT_DATE - INTERVAL '${days} days'
       ORDER BY date DESC`,
      [businessId]
    );
    return result.rows;
  }

  static async getTotalStats(businessId) {
    const result = await query(
      `SELECT 
        COALESCE(SUM(page_views), 0) as total_page_views,
        COALESCE(SUM(whatsapp_clicks), 0) as total_whatsapp_clicks
       FROM analytics 
       WHERE business_id = $1`,
      [businessId]
    );
    return result.rows[0];
  }

  static async getDateRange(businessId, startDate, endDate) {
    const result = await query(
      `SELECT * FROM analytics 
       WHERE business_id = $1 AND date >= $2 AND date <= $3
       ORDER BY date ASC`,
      [businessId, startDate, endDate]
    );
    return result.rows;
  }

  static async getPlatformStats() {
    const result = await query(
      `SELECT 
        COUNT(DISTINCT business_id) as total_businesses,
        COALESCE(SUM(page_views), 0) as total_page_views,
        COALESCE(SUM(whatsapp_clicks), 0) as total_whatsapp_clicks
       FROM analytics`
    );
    return result.rows[0];
  }
}
