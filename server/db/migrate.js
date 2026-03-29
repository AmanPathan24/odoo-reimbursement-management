const fs = require('fs');
const path = require('path');
const db = require('./index');

async function runMigrations() {
  const client = await db.pool.connect();
  try {
    // Create migrations log table
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations_log (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort(); // Run alphabetical sequence

    for (const file of files) {
      // Check if already executed
      const result = await client.query('SELECT id FROM migrations_log WHERE filename = $1', [file]);
      if (result.rows.length === 0) {
        console.log(`Executing migration: ${file}`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
        
        await client.query('BEGIN');
        try {
          await client.query(sql);
          await client.query('INSERT INTO migrations_log (filename) VALUES ($1)', [file]);
          await client.query('COMMIT');
          console.log(`Successfully migrated: ${file}`);
        } catch (err) {
          await client.query('ROLLBACK');
          console.error(`Error in migration ${file}:`, err);
          throw err;
        }
      }
    }
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    client.release();
  }
}

module.exports = runMigrations;
