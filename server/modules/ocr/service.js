const Tesseract = require('tesseract.js');
const db = require('../../db/index');

async function processReceiptAsync(expenseId, filePath, companyId) {
  try {
    console.log(`[OCR] Processing started for expense: ${expenseId}`);
    
    // Parse the image natively
    const { data: { text } } = await Tesseract.recognize(filePath, 'eng');
    console.log(`[OCR] Extraction finished for expense: ${expenseId}`);
    
    // Attempt rudimentary amount bounding box selection using standard regex
    const amountRegex = /\b\d{1,3}(?:,\d{3})*(?:\.\d{2})?\b/g;
    const matches = text.match(amountRegex);
    
    let maxAmount = 0.00;
    
    if (matches && matches.length > 0) {
      // Find the absolute largest decimal in the text matching the standard US currency bounding
      const values = matches.map(m => parseFloat(m.replace(/,/g, '')));
      maxAmount = Math.max(...values);
    }
    
    console.log(`[OCR] Detected max amount: ${maxAmount}`);

    // Update the drafting expense tracking row
    await db.query(`
      UPDATE expenses 
      SET amount = $1, amount_in_base = $1, ocr_text = $2, ocr_status = 'complete' 
      WHERE id = $3 AND company_id = $4
    `, [maxAmount, text, expenseId, companyId]);
    
  } catch (error) {
    console.error(`[OCR] Failed processing expense: ${expenseId}`, error);
    
    // Mark as failed
    try {
      await db.query(`
        UPDATE expenses 
        SET ocr_status = 'failed' 
        WHERE id = $1 AND company_id = $2
      `, [expenseId, companyId]);
    } catch (e) {
      console.error(`[OCR] Failed to update error state for expense: ${expenseId}`, e);
    }
  }
}

module.exports = {
  processReceiptAsync
};
