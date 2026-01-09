import { getClient } from '../config/database.js';
import { up } from './001_initial_schema.js';

const runMigrations = async () => {
  const client = await getClient();
  
  try {
    console.log('Starting database migrations...');
    
    await client.query('BEGIN');
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    const result = await client.query(
      `SELECT name FROM migrations WHERE name = $1`,
      ['001_initial_schema']
    );
    
    if (result.rows.length === 0) {
      console.log('Running migration: 001_initial_schema');
      await up(client);
      await client.query(
        `INSERT INTO migrations (name) VALUES ($1)`,
        ['001_initial_schema']
      );
      console.log('Migration 001_initial_schema completed successfully');
    } else {
      console.log('Migration 001_initial_schema already executed');
    }
    
    await client.query('COMMIT');
    console.log('All migrations completed successfully');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    process.exit(0);
  }
};

runMigrations().catch(console.error);
