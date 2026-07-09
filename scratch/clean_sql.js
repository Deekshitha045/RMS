const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'backup.sql');
const content = fs.readFileSync(filePath, 'utf8');

// Identify the start of the data section
const startMarker = '-- Data for Name: fee_receipts';
const endMarker = '-- Name: fee_receipts fee_receipts_pkey';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
    console.error('Markers not found');
    process.exit(1);
}

// Get the part before and after
let before = content.slice(0, startIndex);
// Back up to the previous -- header
const lastHeaderIdx = before.lastIndexOf('\n--\n-- Data for Name'); // Try common pg_dump pattern
// If not found, just use startIndex
const splitIdx = lastHeaderIdx !== -1 ? lastHeaderIdx : startIndex;

const finalContent = content.slice(0, splitIdx) + '\n\n' + content.slice(endIndex);

fs.writeFileSync(filePath, finalContent, 'utf8');
console.log('Cleaned file written. New length:', finalContent.length);
