const authService = require('./service');

async function register(req, res, next) {
  try {
    const { companyName, country, baseCurrency, adminName, adminEmail, password } = req.body;
    
    // Quick validation
    if (!companyName || !adminEmail || !password) {
      return res.status(400).json({ success: false, errors: ['Missing required fields'] });
    }

    const result = await authService.registerCompanyAdmin({
      companyName, country, baseCurrency, adminName, adminEmail, password
    });

    res.status(201).json({ success: true, ...result });
  } catch (err) {
    if (err.code === '23505') { // Postgres unique violation (e.g. email)
      return res.status(409).json({ success: false, errors: ['Email or Resource already exists'] });
    }
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ success: false, errors: ['Email and password required'] });
    }

    const result = await authService.loginUser({ email, password });
    
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    if (err.message === 'Invalid email or password') {
      return res.status(401).json({ success: false, errors: [err.message] });
    }
    next(err);
  }
}

module.exports = {
  register,
  login
};
