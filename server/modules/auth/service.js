const db = require('../../db/index');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../../middleware/auth');

async function registerCompanyAdmin({ companyName, country, baseCurrency, adminName, adminEmail, password }) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // Create Company
    const companyRes = await client.query(`
      INSERT INTO companies (name, country, base_currency)
      VALUES ($1, $2, $3)
      RETURNING id
    `, [companyName, country, baseCurrency]);
    
    const companyId = companyRes.rows[0].id;

    // Hash Password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create Admin User
    const userRes = await client.query(`
      INSERT INTO users (company_id, name, email, password_hash, role)
      VALUES ($1, $2, $3, $4, 'admin')
      RETURNING id, name, email, role, company_id;
    `, [companyId, adminName, adminEmail, passwordHash]);

    const adminUser = userRes.rows[0];

    // Commit Transaction
    await client.query('COMMIT');

    // Create JWT
    const token = jwt.sign(
      { userId: adminUser.id, role: adminUser.role, companyId: adminUser.company_id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return { user: adminUser, token };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function loginUser({ email, password }) {
  const userRes = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  if (userRes.rows.length === 0) {
    throw new Error('Invalid email or password');
  }

  const user = userRes.rows[0];
  
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role, companyId: user.company_id },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, company_id: user.company_id },
    token
  };
}

module.exports = {
  registerCompanyAdmin,
  loginUser
};
