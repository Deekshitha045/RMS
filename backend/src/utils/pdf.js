const fs = require('fs');
const fsPromises = require('fs/promises');
const path = require('path');
const PDFDocument = require('pdfkit');
const dayjs = require('dayjs');
const { query } = require('../config/db');

const BASE_UPLOAD_DIR = path.join(process.cwd(), 'TEMP_RECEIPTS');

// Global progress tracker for bulk operations
const bulkProgress = new Map();

function setBulkProgress(batchId, progress, message) {
  bulkProgress.set(batchId, { progress, message, timestamp: Date.now() });
}

function getBulkProgress(batchId) {
  return bulkProgress.get(batchId) || { progress: 0, message: 'Starting...' };
}

// Cleanup old progress every 5 minutes
const progressInterval = setInterval(() => {
  const now = Date.now();
  for (const [id, data] of bulkProgress.entries()) {
    if (now - data.timestamp > 1000 * 60 * 5) bulkProgress.delete(id);
  }
}, 1000 * 60 * 5);
if (progressInterval.unref) {
  progressInterval.unref();
}

const RECIEPT_LOGO_PATH = path.join(__dirname, '..', 'assets', 'logo.jpeg');

// Simple number to words helper for salary
function toWords(num) {
  if (num === 0) return 'Zero Only';
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (Number(n[1]) !== 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (Number(n[2]) !== 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (Number(n[3]) !== 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (Number(n[4]) !== 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (Number(n[5]) !== 0) ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Only' : 'Only';
  return str.trim();
}

async function getDynamicSettings() {
  const rows = await query('SELECT `key`, `value` FROM settings');
  const dbSettings = rows.reduce((acc, row) => ({ ...acc, [row.key]: row.value }), {});

  const dynamicSettings = {
    fee_seal: null,
    salary_seal: null,
    logo: RECIEPT_LOGO_PATH
  };

  const resolveImagePath = (settingKey) => {
    const val = dbSettings[settingKey];
    if (!val) return null;
    if (val.startsWith('data:')) return val;
    if (path.isAbsolute(val)) return val;
    return path.resolve(__dirname, '..', '..', val);
  };

  dynamicSettings.fee_seal = resolveImagePath('fee_seal') || resolveImagePath('salary_seal');
  dynamicSettings.salary_seal = resolveImagePath('salary_seal') || resolveImagePath('fee_seal');

  return dynamicSettings;
}

async function ensureDirectory(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    await fsPromises.mkdir(dir, { recursive: true });
  }
}

function money(value) {
  return Number(value || 0).toFixed(2);
}

/**
 * Common drawing logic for the receipt shell
 */
async function drawReceipt(doc, { 
  title, 
  receiptNo, 
  date, 
  name, 
  subName, 
  details, 
  extra, 
  rows, 
  total, 
  amount_in_words,
  isSalary = false,
  sealPath,
  qrBuffer = null
}) {
  const labels = isSalary ? {
    name: 'Employee Name',
    subName: 'Employee ID',
    details: 'Month',
    extra: 'Type'
  } : {
    name: "Student's Name",
    subName: "Parent's Name",
    details: 'Class',
    extra: 'Year'
  };

  const margin = 20; 
  const pageWidth = 420; // A5 Width
  const pageHeight = 595; // A5 Height

  // 1. Draw Border - Thick and bold exactly like preview
  const borderWidth = 1.5;
  doc.rect(margin, margin, pageWidth - (margin * 2), pageHeight - (margin * 2))
     .lineWidth(borderWidth)
     .stroke();

  // 2. Draw Watermark - Perfectly flush center of the page
  if (fs.existsSync(RECIEPT_LOGO_PATH)) {
    doc.save()
       .opacity(0.10)
       .image(RECIEPT_LOGO_PATH, pageWidth/2 - 85, pageHeight/2 - 85, { width: 170 })
       .restore();
  }

  // 3. Header
  const headerY = margin + 15;
  
  // Header Logo (Left)
  if (fs.existsSync(RECIEPT_LOGO_PATH)) {
    doc.image(RECIEPT_LOGO_PATH, margin + 5, headerY, { width: 60, height: 60 });
  }

  doc.fillColor('#000')
     .font('Times-Bold')
     .fontSize(13)
     .text('DCS INTERNATIONAL SCHOOL', margin, headerY + 5, { width: pageWidth - (margin * 2), align: 'center' });
  
  doc.font('Times-Italic').fontSize(8.5).text('Managed by DCS Education Trust ®', { align: 'center' });
  doc.font('Times-Bold').fontSize(8).text('Affiliated to CBSE, New Delhi. Affiliation No. : 888888', { align: 'center' });
  doc.font('Times-Roman').fontSize(7.5).text('Dummy Layout, Electronic City, Bengaluru - 560 100', { align: 'center' });
  doc.font('Times-Bold').fontSize(7.5).text('(M) : 9876543210, 9876543211', { align: 'center' });

  // Double Lines for Header Bottom (Dynamic based on text flow)
  const lineY = doc.y + 12;
  doc.moveTo(margin + 5, lineY).lineTo(pageWidth - margin - 5, lineY).lineWidth(0.5).stroke();
  doc.moveTo(margin + 5, lineY + 2.5).lineTo(pageWidth - margin - 5, lineY + 2.5).lineWidth(1.5).stroke();

  // 4. Receipt Title
  doc.y = lineY + 15; 
  doc.font('Times-Bold').fontSize(12).text(title.toUpperCase(), { 
    align: 'center', 
    underline: true
  });

  // 5. Metadata Grid
  const gridY = doc.y + 20;
  const colYSpacing = 18;
  
  const leftColX = margin + 10;
  const leftLabelW = 75;
  
  const rightColX = pageWidth / 2 + 10;
  const rightLabelW = 35;

  doc.fontSize(9.5);
  
  // Left Column
  doc.font('Times-Bold').text(`${labels.name} :`, leftColX, gridY);
  doc.font('Times-BoldItalic').text(name || '-', leftColX + leftLabelW, gridY);
  doc.moveTo(leftColX + leftLabelW - 2, gridY + 11).lineTo(leftColX + 175, gridY + 11).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  doc.font('Times-Bold').text(`${labels.subName} :`, leftColX, gridY + colYSpacing);
  doc.font('Times-BoldItalic').text(subName || '-', leftColX + leftLabelW, gridY + colYSpacing);
  doc.moveTo(leftColX + leftLabelW - 2, gridY + colYSpacing + 11).lineTo(leftColX + 175, gridY + colYSpacing + 11).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  doc.font('Times-Bold').text(`${labels.details} :`, leftColX, gridY + colYSpacing * 2);
  doc.font('Times-BoldItalic').text(details || '-', leftColX + leftLabelW, gridY + colYSpacing * 2);
  doc.moveTo(leftColX + leftLabelW - 2, gridY + colYSpacing * 2 + 11).lineTo(leftColX + 175, gridY + colYSpacing * 2 + 11).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  // Right Column
  doc.font('Times-Bold').text('No. :', rightColX, gridY);
  doc.fillColor('red').font('Courier-Bold').text(receiptNo || '-', rightColX + rightLabelW, gridY);
  doc.fillColor('black').font('Times-Bold');
  doc.moveTo(rightColX + rightLabelW - 2, gridY + 11).lineTo(pageWidth - margin - 10, gridY + 11).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  doc.text('Date :', rightColX, gridY + colYSpacing);
  const istDate = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date));
  doc.font('Times-BoldItalic').text(istDate, rightColX + rightLabelW, gridY + colYSpacing);
  doc.moveTo(rightColX + rightLabelW - 2, gridY + colYSpacing + 11).lineTo(pageWidth - margin - 10, gridY + colYSpacing + 11).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  doc.font('Times-Bold').text(`${labels.extra} :`, rightColX, gridY + colYSpacing * 2);
  doc.font('Times-BoldItalic').text(extra || '-', rightColX + rightLabelW, gridY + colYSpacing * 2);
  doc.moveTo(rightColX + rightLabelW - 2, gridY + colYSpacing * 2 + 11).lineTo(pageWidth - margin - 10, gridY + colYSpacing * 2 + 11).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  // 6. Table
  const tableTop = gridY + colYSpacing * 2 + 25;
  const tableX = margin + 5;
  const tableWidth = pageWidth - (margin * 2) - 10;
  
  const col1Width = tableWidth * 0.10;
  const col2Width = tableWidth * 0.60;
  const col3Width = tableWidth * 0.30;

  // Table Header
  doc.rect(tableX, tableTop, tableWidth, 22).lineWidth(1).stroke();
  doc.font('Times-Bold').fontSize(8.5);
  doc.text('SL. NO.', tableX, tableTop + 7, { width: col1Width, align: 'center' });
  doc.text('DESCRIPTION', tableX + col1Width + 5, tableTop + 7, { width: col2Width - 5, align: 'left' });
  doc.text('AMOUNT (Rs.)', tableX + col1Width + col2Width, tableTop + 7, { width: col3Width - 5, align: 'right' }); 

  doc.moveTo(tableX + col1Width, tableTop).lineTo(tableX + col1Width, tableTop + 22).stroke();
  doc.moveTo(tableX + col1Width + col2Width, tableTop).lineTo(tableX + col1Width + col2Width, tableTop + 22).stroke();

  // Table Rows
  let currentY = tableTop + 22;
  doc.font('Times-Roman').fontSize(9.5);
  
  rows.forEach((row, i) => {
    const rowH = 26;
    doc.rect(tableX, currentY, tableWidth, rowH).lineWidth(1).stroke();
    
    doc.text((i + 1) + '.', tableX, currentY + 8, { width: col1Width, align: 'center' });
    doc.text(row.label || '-', tableX + col1Width + 5, currentY + 8, { width: col2Width - 5 });
    doc.font('Times-Bold').text(row.value || '-', tableX + col1Width + col2Width, currentY + 8, { width: col3Width - 8, align: 'right' });
    doc.font('Times-Roman');

    doc.moveTo(tableX + col1Width, currentY).lineTo(tableX + col1Width, currentY + rowH).stroke();
    doc.moveTo(tableX + col1Width + col2Width, currentY).lineTo(tableX + col1Width + col2Width, currentY + rowH).stroke();
    
    currentY += rowH;
  });

  // Total Row
  doc.rect(tableX, currentY, tableWidth, 26).lineWidth(1).stroke();
  doc.moveTo(tableX, currentY).lineTo(tableX + tableWidth, currentY).lineWidth(2).stroke(); // thick top for total
  
  doc.font('Times-Bold').fontSize(11);
  doc.text('TOTAL', tableX, currentY + 8, { width: col1Width + col2Width - 15, align: 'right' });
  doc.text(`Rs. ${total || '0.00'}`, tableX + col1Width + col2Width, currentY + 8, { width: col3Width - 8, align: 'right' });
  
  // restore line width
  doc.lineWidth(1);
  doc.moveTo(tableX + col1Width + col2Width, currentY).lineTo(tableX + col1Width + col2Width, currentY + 26).stroke();
  currentY += 26; // Advance past the total row!

  // 7. Footer - Pushed to the bottom of the page safely inside border
  const footerY = currentY + 20;
  
  const sealWidth = 45;
  const sealHeight = 45;
  const sealX = pageWidth - margin - sealWidth - 20; 
  const sealY = footerY - 15;

  // QR Code on bottom left
  if (qrBuffer) {
    try {
      const qrSize = 42;
      doc.image(qrBuffer, margin + 8, footerY - 15, { width: qrSize, height: qrSize });
      doc.font('Times-Bold').fontSize(6.5).text('Scan to verify', margin + 5, footerY + 28, { width: qrSize + 6, align: 'center' });
    } catch (e) {
      console.error('Failed to render QR Code on PDF:', e);
    }
  }

  // Rupees in Words - Positioned after QR code
  const wordsX = qrBuffer ? margin + 60 : margin + 10;
  doc.font('Times-Bold').fontSize(8.5).text('Rupees in Words:', wordsX, footerY + 20);
  doc.font('Times-BoldItalic').text(amount_in_words || 'Zero Only', wordsX + 75, footerY + 20);
  doc.moveTo(wordsX + 73, footerY + 30).lineTo(sealX - 10, footerY + 30).lineWidth(0.5).dash(1, { space: 1 }).stroke().undash();

  if (sealPath) {
    try {
      if (sealPath.startsWith('data:')) {
        const base64Data = sealPath.split(';base64,').pop();
        const sealBuffer = Buffer.from(base64Data, 'base64');
        doc.image(sealBuffer, sealX, sealY, { width: sealWidth, height: sealHeight });
      } else if (fs.existsSync(sealPath)) {
        doc.image(sealPath, sealX, sealY, { width: sealWidth, height: sealHeight });
      }
    } catch (err) {
      console.error('Failed to draw seal image:', err);
    }
  }

  doc.moveTo(sealX - 5, footerY + 32).lineTo(sealX + sealWidth + 5, footerY + 32).lineWidth(1).stroke();
  doc.font('Times-Bold').fontSize(8).text('SCHOOL SEAL', sealX - 5, footerY + 36, { width: sealWidth + 10, align: 'center' });
}

async function generateFeePdf(receipt, outputPath = null, dynamicSettings = null) {
  if (outputPath) await ensureDirectory(outputPath);
  if (!dynamicSettings) dynamicSettings = await getDynamicSettings();
  
  // Generate QR Verification Token & Buffer
  let qrBuffer = null;
  try {
    const { getOrCreateVerificationToken, getVerificationUrl, generateQrCodeBuffer } = require('../services/qrService');
    const tokenObj = await getOrCreateVerificationToken(receipt.receipt_no, 'Fee', receipt.student_id);
    const verificationUrl = getVerificationUrl(tokenObj.public_token);
    qrBuffer = await generateQrCodeBuffer(verificationUrl);
  } catch (err) {
    console.error('Failed to generate QR token for fee PDF:', err);
  }

  const doc = new PDFDocument({ size: 'A5', margin: 0 });
  
  let stream;
  if (outputPath) {
    stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);
  } else {
    // Generate to buffer
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    stream = new Promise((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }

  const feeRows = [
    { label: 'School Maintenance Fee', value: receipt.school_maintenance_fee },
    { label: 'Term Fee', value: receipt.term_fee },
    { label: 'Tuition Fee', value: receipt.tuition_fee },
    { label: 'Computer Fee', value: receipt.computer_fee },
    { label: 'Library Fee', value: receipt.library_fee },
    { label: 'Lab Fee', value: receipt.lab_fee },
    { label: 'Smart Class Fee', value: receipt.smart_class_fee },
    { label: 'Sports & Games Fee', value: receipt.sports_games_fee },
    { label: 'Others', value: receipt.others_fee || receipt.others }
  ].map(row => ({
    label: row.label,
    value: (row.value === undefined || row.value === null || row.value === '' || Number(row.value) === 0) ? '-' : Number(row.value).toFixed(2)
  }));

  await drawReceipt(doc, {
    title: 'Fee Receipt',
    receiptNo: receipt.receipt_no,
    date: receipt.date,
    name: receipt.student_name,
    subName: receipt.parent_name,
    details: receipt.class,
    extra: receipt.academic_year,
    rows: feeRows,
    total: money(receipt.amount),
    amount_in_words: receipt.amount_in_words,
    isSalary: false,
    sealPath: dynamicSettings.fee_seal,
    qrBuffer
  });

  doc.end();
  
  if (outputPath) {
    return new Promise((resolve) => stream.on('finish', () => resolve(outputPath)));
  } else {
    return stream; // This is the buffer promise
  }
}

async function generateSalaryPdf(receipt, outputPath = null, dynamicSettings = null) {
  if (outputPath) await ensureDirectory(outputPath);
  if (!dynamicSettings) dynamicSettings = await getDynamicSettings();
  
  // Generate QR Verification Token & Buffer for Salary Slip
  let qrBuffer = null;
  try {
    const { getOrCreateVerificationToken, getVerificationUrl, generateQrCodeBuffer } = require('../services/qrService');
    const tokenObj = await getOrCreateVerificationToken(receipt.receipt_no, 'Salary', null, receipt.employee_id);
    const verificationUrl = getVerificationUrl(tokenObj.public_token);
    qrBuffer = await generateQrCodeBuffer(verificationUrl);
  } catch (err) {
    console.error('Failed to generate QR token for salary PDF:', err);
  }

  const doc = new PDFDocument({ size: 'A5', margin: 0 });

  let stream;
  if (outputPath) {
    stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);
  } else {
    // Generate to buffer
    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    stream = new Promise((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
    });
  }

  const salaryRows = [
    { label: 'Basic Salary', value: money(receipt.basic_salary) },
    { label: 'Allowances', value: money(receipt.allowances) },
    { label: 'Deductions', value: receipt.deductions > 0 ? `-${money(receipt.deductions)}` : '0.00' }
  ];

  const netSalaryVal = Number(String(receipt.net_salary || 0).replace(/[^0-9.-]+/g, ""));
  const amountInWords = receipt.amount_in_words || toWords(netSalaryVal);

  await drawReceipt(doc, {
    title: 'Salary Receipt',
    receiptNo: receipt.receipt_no,
    date: receipt.created_at || new Date(),
    name: receipt.employee_name,
    subName: receipt.employee_id,
    details: receipt.month,
    extra: 'Salary',
    rows: salaryRows,
    total: money(netSalaryVal),
    amount_in_words: amountInWords,
    isSalary: true,
    sealPath: dynamicSettings.salary_seal,
    qrBuffer
  });

  doc.end();

  if (outputPath) {
    return new Promise((resolve) => stream.on('finish', () => resolve(outputPath)));
  } else {
    return stream; // Buffer promise
  }
}



/**
 * Optimized parallel bulk renderer with concurrency control
 */
async function renderBulkSalaryPdfs(receipts, batchId = null, limitCount = 5) {
  const pLimit = require('p-limit');
  const limit = pLimit(limitCount);
  const dynamicSettings = await getDynamicSettings();
  
  console.log(`[PDF] Starting parallel render for ${receipts.length} PDFs (limit: ${limitCount})`);
  
  let completed = 0;
  return Promise.all(
    receipts.map(receipt => 
      limit(async () => {
        const start = Date.now();
        const buffer = await generateSalaryPdf(receipt, null, dynamicSettings);
        completed++;
        
        if (batchId) {
          const percent = Math.floor((completed / receipts.length) * 80); // First 80% for PDF rendering
          setBulkProgress(batchId, percent, `Rendering PDFs (${completed}/${receipts.length})...`);
        }
        
        console.log(`[PDF] Rendered ${completed}/${receipts.length}: ${receipt.employee_name} (${Date.now() - start}ms)`);
        return { ...receipt, pdf_content: buffer };
      })
    )
  );
}

module.exports = {
  generateFeePdf,
  generateSalaryPdf,
  renderBulkSalaryPdfs,
  getBulkProgress,
  setBulkProgress,
  ensureDirectory,
  getDynamicSettings
};