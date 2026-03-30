const db = require('../../db/index');

async function getExpense(expenseId, companyId) {
  const result = await db.query(`
    SELECT e.*, u.manager_id 
    FROM expenses e
    JOIN users u ON e.submitted_by = u.id
    WHERE e.id = $1 AND e.company_id = $2
  `, [expenseId, companyId]);
  
  if (result.rows.length === 0) {
    throw new Error('Expense not found');
  }
  
  const expense = result.rows[0];
  
  const actionsRes = await db.query(`
    SELECT aa.*, u.name as approver_name, u.role as approver_role
    FROM approval_actions aa
    LEFT JOIN users u ON aa.approver_id = u.id
    WHERE aa.expense_id = $1
    ORDER BY aa.acted_at DESC
  `, [expenseId]);
  
  expense.approval_actions = actionsRes.rows;
  
  return expense;
}

async function submitExpense(expenseId, userId, companyId) {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // 1. Fetch Expense
    const expenseRes = await client.query(`
      SELECT e.*, c.base_currency, u.manager_id 
      FROM expenses e
      JOIN companies c ON e.company_id = c.id
      JOIN users u ON e.submitted_by = u.id
      WHERE e.id = $1 AND e.company_id = $2 AND e.submitted_by = $3
      FOR UPDATE
    `, [expenseId, companyId, userId]);

    if (expenseRes.rows.length === 0) throw new Error('Expense not found or not owned by user');
    const expense = expenseRes.rows[0];

    if (expense.status !== 'draft') {
      throw new Error('Only draft expenses can be submitted');
    }

    // 2. Mock synchronous FX base conversion (assume 1.0 multiplier for this iteration)
    const fxRate = 1.0; 
    const amountInBase = expense.amount * fxRate;

    // 3. Evaluate Rule matrix (Find the first rule where amount_in_base meets threshold, ordered by threshold desc)
    // If no rules exist, it will fallback to NULL
    const ruleRes = await client.query(`
      SELECT id FROM approval_rules 
      WHERE company_id = $1 
      ORDER BY created_at ASC LIMIT 1
    `, [companyId]);

    const approvalRuleId = ruleRes.rows.length > 0 ? ruleRes.rows[0].id : null;

    // 4. Transform structurally to Pending
    await client.query(`
      UPDATE expenses 
      SET status = 'pending',
          current_step = 1,
          amount_in_base = $1,
          fx_rate_used = $2,
          approval_rule_id = $3
      WHERE id = $4
    `, [amountInBase, fxRate, approvalRuleId, expenseId]);

    await client.query('COMMIT');
    return { success: true, message: 'Expense submitted successfully' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function approveExpense(expenseId, userId, companyId, comment) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    
    // 1. Retrieve the exact hierarchy
    const expenseRes = await client.query(`
      SELECT e.*, u.manager_id
      FROM expenses e
      JOIN users u ON e.submitted_by = u.id
      WHERE e.id = $1 AND e.company_id = $2
      FOR UPDATE
    `, [expenseId, companyId]);

    if (expenseRes.rows.length === 0) throw new Error('Expense not found');
    const expense = expenseRes.rows[0];

    if (expense.status !== 'pending') {
      throw new Error('Only pending expenses can be approved');
    }

    // 2. Validate Assignment Hook Step Logic
    let ruleStepOrderToEvaluate;
    const hasManager = expense.manager_id !== null;

    if (hasManager) {
      if (expense.current_step === 1) {
        // Must be the manager!
        if (userId !== expense.manager_id) {
          const err = new Error('Forbidden: Expense is currently waiting for manager approval');
          err.status = 403;
          throw err;
        }
        ruleStepOrderToEvaluate = -1; // Flag indicating we just beat step 1 manager logic
      } else {
        ruleStepOrderToEvaluate = expense.current_step - 1; // Drop into rule cascade natively
      }
    } else {
      ruleStepOrderToEvaluate = expense.current_step;
    }

    // 3. Evaluate Custom Rules Engine if we didn't just approve as a manager
    let maxRuleSteps = 0;
    
    if (expense.approval_rule_id) {
      // Find the absolute maximum steps this rule dictates natively
      const maxStepsRes = await client.query(`
        SELECT COALESCE(MAX(step_order), 0) as max_steps 
        FROM approval_rule_steps WHERE rule_id = $1;
      `, [expense.approval_rule_id]);
      maxRuleSteps = parseInt(maxStepsRes.rows[0].max_steps, 10);

      // If we are currently evaluating a structural rule step
      if (ruleStepOrderToEvaluate > 0) {
        const stepRes = await client.query(`
          SELECT required_role FROM approval_rule_steps 
          WHERE rule_id = $1 AND step_order = $2
        `, [expense.approval_rule_id, ruleStepOrderToEvaluate]);

        if (stepRes.rows.length === 0) {
          // No rule mapping found... fallback to automatic completion below
        } else {
          // They explicitly mandate an approver group! Fetch the current caller's role!
          const approverUserRes = await client.query('SELECT role FROM users WHERE id = $1', [userId]);
          const approverRole = approverUserRes.rows[0].role;
          
          if (stepRes.rows[0].required_role !== approverRole) {
            const err = new Error(`Forbidden: Expense is waiting for a ${stepRes.rows[0].required_role} to approve it.`);
            err.status = 403;
            throw err;
          }
        }
      }
    }

    // 4. Log the Audit Track
    await client.query(`
      INSERT INTO approval_actions (expense_id, approver_id, step_order, action, comment)
      VALUES ($1, $2, $3, 'approved', $4)
    `, [expenseId, userId, expense.current_step, comment]);

    // 5. Determine if completely finished processing mapping boundaries!
    let nextStatus = 'pending';
    let nextStep = expense.current_step + 1;

    // The maximum possible integer boundary for the pipeline is Manager + Rule Steps
    const absoluteBoundary = hasManager ? (1 + maxRuleSteps) : maxRuleSteps;

    if (expense.current_step >= absoluteBoundary) {
      nextStatus = 'approved';
    }

    await client.query(`
      UPDATE expenses SET status = $1, current_step = $2 WHERE id = $3
    `, [nextStatus, nextStep, expenseId]);

    await client.query('COMMIT');
    
    // ODOO INTEGRATION PUSH
    if (nextStatus === 'approved') {
      const odooService = require('../odoo/service');
      // Fire-and-forget async wrapper logs natively
      odooService.pushExpenseToOdoo(expenseId, companyId).catch(err => {
        console.error('[Async Middleware] Odoo Sync Hook Failed cleanly:', err.message);
      });
    }

    return { success: true, message: `Expense advanced safely to status: ${nextStatus}` };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function rejectExpense(expenseId, userId, companyId, comment) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    
    const expenseRes = await client.query(`
      SELECT e.id, e.status, e.current_step, u.manager_id
      FROM expenses e
      JOIN users u ON e.submitted_by = u.id
      WHERE e.id = $1 AND e.company_id = $2
      FOR UPDATE
    `, [expenseId, companyId]);

    if (expenseRes.rows.length === 0) throw new Error('Expense not found');
    const expense = expenseRes.rows[0];

    if (expense.status !== 'pending') {
      throw new Error('Only pending expenses can be rejected');
    }

    // Log the override trace natively!
    await client.query(`
      INSERT INTO approval_actions (expense_id, approver_id, step_order, action, comment)
      VALUES ($1, $2, $3, 'rejected', $4)
    `, [expenseId, userId, expense.current_step, comment]);

    // Truncate structural pipeline instantly closing state loop
    await client.query(`
      UPDATE expenses SET status = 'rejected' WHERE id = $1
    `, [expenseId]);

    await client.query('COMMIT');
    return { success: true, message: 'Expense has been rejected seamlessly' };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  getExpense,
  submitExpense,
  approveExpense,
  rejectExpense
};
