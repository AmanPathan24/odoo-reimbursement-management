const db = require('../../db/index');
const { processReceiptAsync } = require('./service');

async function scanReceipt(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, errors: ['No receipt file uploaded'] });
    }

    const { companyId, userId } = req.user;
    
    // We get the base currency of the company to default it to draft settings!
    const companyRes = await db.query('SELECT base_currency FROM companies WHERE id = $1', [companyId]);
    const currency = companyRes.rows[0].base_currency;

    // Notice amount is set to 0.01 since parsing happens concurrently later and amount > 0 is enforced.
    const expenseRes = await db.query(`
      INSERT INTO expenses (company_id, submitted_by, expense_date, amount, currency, receipt_path, status, ocr_status)
      VALUES ($1, $2, NOW(), 0.01, $3, $4, 'draft', 'processing')
      RETURNING id, receipt_path, status, ocr_status;
    `, [companyId, userId, currency, req.file.path]);

    const expense = expenseRes.rows[0];

    // Return the response immediately to the client to unblock!
    res.status(202).json({ success: true, data: expense, message: 'Receipt is being processed natively via Tesseract OCR' });

    // Initiate background processing pipe natively dropping await logic
    processReceiptAsync(expense.id, req.file.path, companyId).catch(console.error);
    
  } catch (err) {
    next(err);
  }
}

module.exports = {
  scanReceipt
};
