const fs = require('fs');
const path = require('path');

const filePath = path.join(process.cwd(), 'backup.sql');
const content = fs.readFileSync(filePath, 'utf8');

console.log('File length:', content.length);
console.log('First 100 chars:', content.slice(0, 100).replace(/\n/g, '\\n').replace(/\r/g, '\\r'));

const searchStr1 = '-- Data for Name: fee_receipts';
const searchStr2 = '-- Name: fee_receipts fee_receipts_pkey';

console.log('Search 1 index:', content.indexOf(searchStr1));
console.log('Search 2 index:', content.indexOf(searchStr2));

// If found, let's see the surrounding text
if (content.indexOf(searchStr1) !== -1) {
    const idx = content.indexOf(searchStr1);
    console.log('Surrounding Search 1:', content.slice(idx - 10, idx + 50).replace(/\n/g, '\\n').replace(/\r/g, '\\r'));
}
