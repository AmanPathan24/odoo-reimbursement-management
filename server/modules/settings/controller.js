const db = require('../../db/index');

async function getRules(req, res, next) {
  try {
    const { companyId } = req.user;
    
    // Fetch all rules and parse their embedded steps natively!
    const rulesRes = await db.query(`
      SELECT r.id, r.name, r.amount_threshold, 
             json_agg(json_build_object('step_order', s.step_order, 'required_role', s.required_role) ORDER BY s.step_order ASC) as steps
      FROM approval_rules r
      LEFT JOIN approval_rule_steps s ON r.id = s.rule_id
      WHERE r.company_id = $1
      GROUP BY r.id
      ORDER BY r.amount_threshold DESC
    `, [companyId]);

    res.status(200).json({ success: true, data: rulesRes.rows });
  } catch (err) {
    next(err);
  }
}

async function createRules(req, res, next) {
  const client = await db.pool.connect();
  try {
    const { companyId } = req.user;
    const { rules } = req.body; 
    // expected: [ { name, amount_threshold, steps: [ { order: 1, role: 'manager' } ] } ]

    if (!Array.isArray(rules)) {
      return res.status(400).json({ success: false, errors: ['Rules must be an array'] });
    }

    await client.query('BEGIN');

    // Nuke existing rules for complete override mapping!
    await client.query('DELETE FROM approval_rule_steps WHERE rule_id IN (SELECT id FROM approval_rules WHERE company_id = $1)', [companyId]);
    await client.query('DELETE FROM approval_rules WHERE company_id = $1', [companyId]);

    for (const rule of rules) {
      const { name, amount_threshold, steps } = rule;
      
      const rRes = await client.query(`
        INSERT INTO approval_rules (company_id, name, amount_threshold) 
        VALUES ($1, $2, $3) RETURNING id
      `, [companyId, name, amount_threshold]);
      
      const newRuleId = rRes.rows[0].id;

      for (const step of steps) {
        await client.query(`
          INSERT INTO approval_rule_steps (rule_id, step_order, required_role)
          VALUES ($1, $2, $3)
        `, [newRuleId, step.order, step.role]);
      }
    }

    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Approval rules universally overridden!' });
    
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}

module.exports = {
  getRules,
  createRules
};
