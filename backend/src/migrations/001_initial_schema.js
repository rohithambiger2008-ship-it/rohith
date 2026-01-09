export const up = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX idx_users_email ON users(email);
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS businesses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      business_name VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      city VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      whatsapp_number VARCHAR(20) NOT NULL,
      address TEXT,
      website_slug VARCHAR(255) UNIQUE NOT NULL,
      logo_url TEXT,
      tagline TEXT,
      about_us TEXT,
      description TEXT,
      plan VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX idx_businesses_user_id ON businesses(user_id);
    CREATE INDEX idx_businesses_slug ON businesses(website_slug);
    CREATE INDEX idx_businesses_plan ON businesses(plan);
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      service_name VARCHAR(255) NOT NULL,
      description TEXT,
      price DECIMAL(10, 2) NOT NULL,
      duration INTEGER,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX idx_services_business_id ON services(business_id);
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      plan_type VARCHAR(20) NOT NULL CHECK (plan_type IN ('free', 'pro')),
      razorpay_subscription_id VARCHAR(255),
      razorpay_order_id VARCHAR(255),
      razorpay_payment_id VARCHAR(255),
      status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'cancelled', 'expired')),
      start_date TIMESTAMP NOT NULL,
      end_date TIMESTAMP,
      amount DECIMAL(10, 2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX idx_subscriptions_business_id ON subscriptions(business_id);
    CREATE INDEX idx_subscriptions_status ON subscriptions(status);
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS analytics (
      id SERIAL PRIMARY KEY,
      business_id INTEGER NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
      page_views INTEGER DEFAULT 0,
      whatsapp_clicks INTEGER DEFAULT 0,
      date DATE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(business_id, date)
    );
    
    CREATE INDEX idx_analytics_business_date ON analytics(business_id, date);
  `);

  await client.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX idx_admin_users_email ON admin_users(email);
  `);

  await client.query(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  const tables = ['users', 'businesses', 'services', 'subscriptions', 'admin_users'];
  for (const table of tables) {
    await client.query(`
      DROP TRIGGER IF EXISTS update_${table}_updated_at ON ${table};
      CREATE TRIGGER update_${table}_updated_at
        BEFORE UPDATE ON ${table}
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
  }
};

export const down = async (client) => {
  await client.query(`DROP TABLE IF EXISTS analytics CASCADE;`);
  await client.query(`DROP TABLE IF EXISTS subscriptions CASCADE;`);
  await client.query(`DROP TABLE IF EXISTS services CASCADE;`);
  await client.query(`DROP TABLE IF EXISTS businesses CASCADE;`);
  await client.query(`DROP TABLE IF EXISTS admin_users CASCADE;`);
  await client.query(`DROP TABLE IF EXISTS users CASCADE;`);
  await client.query(`DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;`);
};
