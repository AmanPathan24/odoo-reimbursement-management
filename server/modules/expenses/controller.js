const expenseService = require('./service');

async function getExpense(req, res, next) {
  try {
    const { companyId } = req.user;
    const { id } = req.params;
    
    const expense = await expenseService.getExpense(id, companyId);
    res.status(200).json({ success: true, data: expense });
    
  } catch (err) {
    if (err.message.includes('not found')) {
      return res.status(404).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

async function submitExpense(req, res, next) {
  try {
    const { companyId, userId } = req.user;
    const { id } = req.params;
    
    const result = await expenseService.submitExpense(id, userId, companyId);
    res.status(200).json(result);
    
  } catch (err) {
    if (err.message.includes('draft')) {
      return res.status(400).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

async function approveExpense(req, res, next) {
  try {
    const { companyId, userId } = req.user;
    const { id } = req.params;
    const { comment } = req.body;
    
    const result = await expenseService.approveExpense(id, userId, companyId, comment);
    res.status(200).json(result);
    
  } catch (err) {
    if (err.status === 403) {
      return res.status(403).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

async function rejectExpense(req, res, next) {
  try {
    const { companyId, userId } = req.user;
    const { id } = req.params;
    const { comment } = req.body;
    
    const result = await expenseService.rejectExpense(id, userId, companyId, comment);
    res.status(200).json(result);
    
  } catch (err) {
    if (err.status === 400) {
      return res.status(400).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

async function undoExpenseAction(req, res, next) {
  try {
    const { companyId, userId } = req.user;
    const { id } = req.params;
    
    const result = await expenseService.undoExpenseAction(id, userId, companyId);
    res.status(200).json(result);
    
  } catch (err) {
    if (err.status === 403 || err.status === 400) {
      return res.status(err.status).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

module.exports = {
  getExpense,
  submitExpense,
  approveExpense,
  rejectExpense,
  undoExpenseAction
};
