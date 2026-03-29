require('dotenv').config();
const express = require('express');
const cors = require('cors');
const runMigrations = require('./db/migrate');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Basic health check route
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'ReimburseFlow API Running' });
});

const path = require('path');

// Static hosting for image bounding
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Global Error Handler enforcing uniform response
app.use('/api/v1/auth', require('./modules/auth/routes'));
app.use('/api/v1/users', require('./modules/users/routes'));
app.use('/api/v1/ocr', require('./modules/ocr/routes'));
app.use('/api/v1/expenses', require('./modules/expenses/routes'));
app.use('/api/v1/settings', require('./modules/settings/routes'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    errors: [err.message || 'Internal Server Error']
  });
});

async function startServer() {
  try {
    // Run automated migrations before accepting requests
    await runMigrations();
    
    app.listen(PORT, () => {
      console.log(`Server started on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server due to migration errors:', error);
    process.exit(1);
  }
}

startServer();
