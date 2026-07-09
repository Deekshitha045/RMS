const createApp = require('./app');
const { config } = require('./config/env');
const { initializeDatabase } = require('./config/bootstrap');

async function start() {
  try {
    await initializeDatabase();

    const app = createApp();
    app.listen(config.port, () => {
      console.log(`Backend server running on port ${config.port}`);
    });
  } catch (error) {
    if (error && (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ECONNREFUSED')) {
      console.error('Failed to start server: TiDB connection failed. Check your DB_* environment variables.');
    } else {
      console.error('Failed to start server:', error);
    }
    process.exit(1);
  }
}

// ONLY run locally
if (!process.env.FUNCTIONS_EMULATOR && !process.env.FIREBASE_CONFIG) {
  start();
}