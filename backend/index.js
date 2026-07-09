const functions = require('firebase-functions');
const admin = require('firebase-admin');
const createApp = require('./src/app');

// Initialize Firebase Admin
admin.initializeApp();

// Create the Express app
const app = createApp();

// Export the app as a Firebase Function with increased memory and timeout for PDF generation
exports.api = functions.https.onRequest({
  memory: '1GiB',
  timeoutSeconds: 120,
  cpu: 1,
}, app);
