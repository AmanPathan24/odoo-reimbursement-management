const db = require('../../db/index');
const bcrypt = require('bcryptjs');

async function getUsers(companyId) {
  const result = await db.query(
    'SELECT id, name, email, role, manager_id, created_at FROM users WHERE company_id = $1 ORDER BY created_at DESC',
    [companyId]
  );
  return result.rows;
}

async function createUser({ companyId, name, email, password, role, managerId }) {
  const passwordHash = await bcrypt.hash(password, 10);
  
  // managerId can be null
  const result = await db.query(`
    INSERT INTO users (company_id, name, email, password_hash, role, manager_id)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, name, email, role, manager_id;
  `, [companyId, name, email, passwordHash, role, managerId || null]);
  
  return result.rows[0];
}

async function updateUser(userId, companyId, { role, managerId }) {
  // We explicitly check companyId to ensure multi-tenant boundary
  const result = await db.query(`
    UPDATE users 
    SET role = COALESCE($1, role),
        manager_id = $2
    WHERE id = $3 AND company_id = $4
    RETURNING id, name, email, role, manager_id;
  `, [role, managerId || null, userId, companyId]);
  
  if (result.rows.length === 0) {
    throw new Error('User not found or unauthorized');
  }
  
  return result.rows[0];
}

module.exports = {
  getUsers,
  createUser,
  updateUser
};
