const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const feeRoutes = require('./routes/feeRoutes');
const salaryRoutes = require('./routes/salaryRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

function createApp() {
  const app = express();
  app.use(compression());

  app.use(helmet({
    crossOriginResourcePolicy: false,
    crossOriginEmbedderPolicy: false
  }));
  app.use(cors({ origin: true, credentials: true }));
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
  app.use('/uploads', express.static(path.resolve(__dirname, '..', 'uploads')));

  app.get('/', (_req, res) => {
    res.json({ status: 'ok', service: 'school-financial-receipt-system' });
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'school-financial-receipt-system' });
  });
  
  app.get('/test-db', async (_req, res) => {
    try {
      const { query } = require('./config/db');
      await query('SELECT 1');
      res.json({
        success: true,
        message: "TiDB Connected Successfully"
      });
    } catch (error) {
      console.error('Database connection test failed:', error);
      res.status(500).json({
        success: false,
        message: "Failed to connect to TiDB",
        error: error.message
      });
    }
  });

  app.use('/auth', authRoutes);
  app.use('/fees', feeRoutes);
  app.use('/receipts', feeRoutes); // Alias for fees
  app.use('/salary', salaryRoutes);
  app.use('/dashboard', dashboardRoutes);
  app.use('/settings', settingsRoutes);

  // Direct alias for login
  const { login } = require('./controllers/authController');
  app.post('/login', login);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;