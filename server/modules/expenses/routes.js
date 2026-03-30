const express = require('express');
const router = express.Router();
const expensesController = require('./controller');
const { authenticateJWT, requireRoles } = require('../../middleware/auth');

// All expense routes require valid authentication 
router.use(authenticateJWT);

// View expense specifically scoped to company isolation
router.get('/:id', expensesController.getExpense);

// Submission flow mappings (draft -> pending)
router.post('/:id/submit', expensesController.submitExpense);

// Manager/Admin explicit approval overrides tracking `current_step`
router.post('/:id/approve', requireRoles(['manager', 'admin']), expensesController.approveExpense);
router.post('/:id/reject', requireRoles(['manager', 'admin']), expensesController.rejectExpense);
router.post('/:id/undo', requireRoles(['manager', 'admin']), expensesController.undoExpenseAction);

module.exports = router;
