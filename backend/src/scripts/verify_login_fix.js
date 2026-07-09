const { findUserByEmail } = require('../models/userModel');

async function verifyRobustSearch() {
  const testCases = [
    'admin1@gmail.com',    // Exact match
    'ADMIN1@GMAIL.COM',    // Case mismatch
    ' admin1@gmail.com ',  // Whitespace
    'Admin1@Gmail.Com'     // Mixed case
  ];

  console.log('--- ROBUST SEARCH VERIFICATION ---');
  for (const email of testCases) {
    try {
      const user = await findUserByEmail(email);
      console.log(`Searching for: "${email}" -> Result: ${user ? 'SUCCESS (Found ID: ' + user.id + ')' : 'FAILED'}`);
    } catch (err) {
      console.error(`Error searching for "${email}":`, err.message);
    }
  }
  process.exit(0);
}

verifyRobustSearch();
