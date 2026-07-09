const { sendPasswordResetEmail } = require('../src/services/mailService');
const dotenv = require('dotenv');
const path = require('path');

// Load env from the same place the app does
dotenv.config({ path: path.join(__dirname, '.env') });

async function testEmail() {
  console.log('Starting email test...');
  console.log('SMTP Config:', {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS ? '********' : 'MISSING',
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT
  });

  try {
    const result = await sendPasswordResetEmail('mr.nikhilgowda2021@gmail.com', 'test-token-123');
    console.log('SUCCESS! Email sent successfully.');
    console.log('Result:', result);
  } catch (error) {
    console.error('FAILED! Email error details:');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    console.error('Stack:', error.stack);
  }
}

testEmail();
