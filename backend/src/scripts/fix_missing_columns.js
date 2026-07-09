const { query } = require('../config/db');

async function migrate() {
  try {
    console.log('--- MIGRATING DATABASE ---');
    
    // Check if amount_in_words exists in salary_receipts
    try {
      await query('ALTER TABLE salary_receipts ADD COLUMN amount_in_words TEXT AFTER month');
      console.log('Added amount_in_words to salary_receipts');
    } catch (e) { console.log('amount_in_words already exists or error:', e.message); }

    // Check if pdf_content exists in salary_receipts
    try {
      await query('ALTER TABLE salary_receipts ADD COLUMN pdf_content LONGBLOB AFTER pdf_path');
      console.log('Added pdf_content to salary_receipts');
    } catch (e) { console.log('pdf_content already exists in salary_receipts or error:', e.message); }

    // Check if pdf_content exists in fee_receipts
    try {
      await query('ALTER TABLE fee_receipts ADD COLUMN pdf_content LONGBLOB AFTER pdf_path');
      console.log('Added pdf_content to fee_receipts');
    } catch (e) { console.log('pdf_content already exists in fee_receipts or error:', e.message); }

    console.log('--- MIGRATION COMPLETE ---');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
