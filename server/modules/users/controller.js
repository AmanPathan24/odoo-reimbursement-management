const userService = require('./service');

async function getUsers(req, res, next) {
  try {
    const list = await userService.getUsers(req.user.companyId);
    res.status(200).json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { name, email, password, role, managerId } = req.body;
    
    // Quick validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, errors: ['Missing required user fields'] });
    }

    if (!['admin', 'manager', 'employee'].includes(role)) {
      return res.status(400).json({ success: false, errors: ['Invalid role assignment'] });
    }

    const result = await userService.createUser({
      companyId: req.user.companyId,
      name, email, password, role, managerId
    });

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, errors: ['User with email already exists'] });
    }
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = req.params.id;
    const { role, managerId } = req.body;
    
    // Validation
    if (role && !['admin', 'manager', 'employee'].includes(role)) {
      return res.status(400).json({ success: false, errors: ['Invalid role update'] });
    }

    const result = await userService.updateUser(userId, req.user.companyId, { role, managerId });
    
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    if (err.message === 'User not found or unauthorized') {
      return res.status(404).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

module.exports = {
  getUsers,
  createUser,
  updateUser
};
