const express = require('express');
const router = express.Router();
const controller = require('./controller');

// GET /api/fx/rate?base=EUR&target=USD
router.get('/rate', controller.getVariables);

// GET /api/fx/resolve?country=France
router.get('/resolve', controller.resolveCurrency);

module.exports = router;
