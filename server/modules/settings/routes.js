const express = require('express');
const router = express.Router();
const settingsController = require('./controller');
const { authenticateJWT, requireRoles } = require('../../middleware/auth');

router.use(authenticateJWT);

router.get('/rules', settingsController.getRules);

// Only administrators configure absolute financial sequence boundaries
router.post('/rules', requireRoles(['admin']), settingsController.createRules);

module.exports = router;
