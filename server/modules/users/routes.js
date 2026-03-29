const express = require('express');
const router = express.Router();
const userController = require('./controller');
const { authenticateJWT, requireRoles } = require('../../middleware/auth');

// All /users routes require valid JWT tokens
router.use(authenticateJWT);

// Both Admins and Managers can GET users
router.get('/', requireRoles(['admin', 'manager']), userController.getUsers);

// Only Admins can CREATE new users logic
router.post('/', requireRoles(['admin']), userController.createUser);

// Only Admins can UPDATE roles/managers
router.put('/:id', requireRoles(['admin']), userController.updateUser);

module.exports = router;
