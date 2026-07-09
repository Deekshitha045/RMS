const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const { initializeDatabase, upsertDefaultAdmin } = require('../config/bootstrap');
const { config } = require('../config/env');

async function run() {
  await initializeDatabase();
  await upsertDefaultAdmin();
  console.log(`Seeded admin user: ${config.admin.username}`);
}

run()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });