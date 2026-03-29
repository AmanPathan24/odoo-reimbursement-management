const express = require('express');
const router = express.Router();
const multer = require('multer');
const ocrController = require('./controller');
const { authenticateJWT, requireRoles } = require('../../middleware/auth');

// Setup multer mapping saving strictly into `uploads/`
const upload = multer({ dest: 'uploads/' });

// Require authentication for OCR scanning workflows
router.use(authenticateJWT);

// Specifically Employees and Managers run receipt attachments!
router.post('/scan', requireRoles(['employee', 'manager', 'admin']), upload.single('receipt'), ocrController.scanReceipt);

module.exports = router;
