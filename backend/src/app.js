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
const academicYearRoutes = require('./routes/academicYearRoutes');
const studentRoutes = require('./routes/studentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const feeStructureRoutes = require('./routes/feeStructureRoutes');
const discountRoutes = require('./routes/discountRoutes');
const refundRoutes = require('./routes/refundRoutes');
const auditLogRoutes = require('./routes/auditLogRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const parentRoutes = require('./routes/parentRoutes');
const verificationRoutes = require('./routes/verificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const aiInsightRoutes = require('./routes/aiInsightRoutes');
const activityRoutes = require('./routes/activityRoutes');
const backupRoutes = require('./routes/backupRoutes');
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
        message: "Database Connected Successfully"
      });
    } catch (error) {
      console.error('Database connection test failed:', error);
      res.status(500).json({
        success: false,
        message: "Failed to connect to database",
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
  app.use('/academic-years', academicYearRoutes);
  app.use('/students', studentRoutes);
  app.use('/employees', employeeRoutes);
  app.use('/fee-structures', feeStructureRoutes);
  app.use('/discounts', discountRoutes);
  app.use('/refunds', refundRoutes);
  app.use('/audit-logs', auditLogRoutes);
  app.use('/payments', paymentRoutes);
  app.use('/parent', parentRoutes);
  app.use('/verification', verificationRoutes);
  app.use('/analytics', analyticsRoutes);
  app.use('/ai-insights', aiInsightRoutes);
  app.use('/activities', activityRoutes);
  app.use('/backups', backupRoutes);

  // Direct alias for login
  const { login } = require('./controllers/authController');
  app.post('/login', login);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;