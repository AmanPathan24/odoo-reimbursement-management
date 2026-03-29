const db = require('./index');

async function seed() {
  const client = await db.pool.connect();
  try {
    console.log('Starting seed process...');
    await client.query('BEGIN');

    // Insert Default Company
    const companyRes = await client.query(`
      INSERT INTO companies (name, country, base_currency)
      VALUES ('Test Corp', 'United States', 'USD')
      RETURNING id;
    `);
    const companyId = companyRes.rows[0].id;
    console.log(`Created Company ID: ${companyId}`);

    // Insert Initial Admin
    await client.query(`
      INSERT INTO users (company_id, name, email, password_hash, role)
      VALUES ($1, 'Admin User', 'admin@testcorp.com', '$2a$12$e2OQn8zWb.Kq7w/G2hVxuOx6jDq1fV8H8w4r5O/L1gV2W4X/Z1z', 'admin');
    `, [companyId]);
    console.log('Created Admin User: admin@testcorp.com (password: password)');

    // Insert Categories
    const categories = ['Travel', 'Meals', 'Office Supplies', 'Software', 'Other'];
    for (const cat of categories) {
      await client.query(`
        INSERT INTO categories (company_id, name)
        VALUES ($1, $2);
      `, [companyId, cat]);
    }
    console.log('Created Default Expense Categories');

    await client.query('COMMIT');
    console.log('Database seeded successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seeding failed:', err);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
