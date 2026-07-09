const path = require('path');
const XLSX = require('xlsx');
const fs = require('fs/promises');
const dayjs = require('dayjs');
const { config } = require('../config/env');
const { formatReceiptNumber } = require('../utils/receiptNumber');
const { generateFeePdf, generateSalaryPdf, renderBulkSalaryPdfs, ensureDirectory, getDynamicSettings } = require('../utils/pdf');
const { createFeeReceipt, getFeeReceiptById, updateFeeReceipt, listFeeReceipts, getFeeSummary, getRecentFees, getFeeReceiptByNo } = require('../models/feeModel');
const { createSalaryReceipt, getSalaryReceiptById, listSalaryReceipts, getSalarySummary, getRecentSalary, getSalaryReceiptByNo, listSalaryByBatchId, updateSalaryReceipt } = require('../models/salaryModel');
const { withTransaction } = require('../config/db');
const { uploadToStorage } = require('../utils/storage');

const os = require('os');
// For receipts, we use a temporary directory so they don't clutter the project 'uploads' folder
// The project 'uploads' folder will be reserved for permanent assets like school seals/logos.
const BASE_UPLOAD_DIR = path.join(os.tmpdir(), 'school-receipts-temp');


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

function feePdfPath(receiptNo) {
  return path.join(BASE_UPLOAD_DIR, 'fees', `${receiptNo}.pdf`);
}

function salaryPdfPath(receiptNo) {
  return path.join(BASE_UPLOAD_DIR, 'salary', `${receiptNo}.pdf`);
}

function buildPreviewReceiptNo(prefix) {
  return `${prefix}-PREVIEW-${dayjs().format('YYYYMMDDHHmmss')}`;
}

function buildFeePreviewReceipt(payload) {
  const validated = {
    ...payload,
    amount: Number(payload.amount)
  };

  const feeRows = [
    { label: 'School Maintenance Fee', value: Number(validated.school_maintenance_fee || 0) },
    { label: 'Term Fee', value: Number(validated.term_fee || 0) },
    { label: 'Tuition Fee', value: Number(validated.tuition_fee || 0) },
    { label: 'Computer Fee', value: Number(validated.computer_fee || 0) },
    { label: 'Library Fee', value: Number(validated.library_fee || 0) },
    { label: 'Lab Fee', value: Number(validated.lab_fee || 0) },
    { label: 'Smart Class Fee', value: Number(validated.smart_class_fee || 0) },
    { label: 'Sports & Games Fee', value: Number(validated.sports_games_fee || 0) },
    { label: 'Others', value: Number(validated.others_fee || 0) }
  ].filter(row => row.value > 0);

  return {
    type: 'fee',
    school: config.school.name,
    school_tagline: config.school.tagline,
    receipt_no: buildPreviewReceiptNo('FEE'),
    date: validated.date,
    student_name: validated.student_name,
    parent_name: validated.parent_name,
    class: validated.class,
    academic_year: validated.academic_year,
    amount: validated.amount,
    amount_in_words: validated.amount_in_words,
    payment_mode: validated.payment_mode,
    remarks: validated.remarks || '',
    school_maintenance_fee: validated.school_maintenance_fee,
    term_fee: validated.term_fee,
    tuition_fee: validated.tuition_fee,
    computer_fee: validated.computer_fee,
    library_fee: validated.library_fee,
    lab_fee: validated.lab_fee,
    smart_class_fee: validated.smart_class_fee,
    sports_games_fee: validated.sports_games_fee,
    others_fee: validated.others_fee,
    rows: [
      { label: 'Student Name', value: validated.student_name },
      { label: "Parent's Name", value: validated.parent_name || '-' },
      { label: 'Class', value: validated.class },
      { label: 'Academic Year', value: validated.academic_year },
      { label: 'Payment Mode', value: validated.payment_mode },
      ...feeRows
    ],
    totals: [
      { label: 'Total Amount', value: Number(validated.amount || 0) },
      { label: 'Status', value: 'Preview only' },
      { label: 'Receipt Type', value: 'Fee' }
    ],
    subtitle: 'Preview only. No database write or PDF generation has occurred yet.',
    footerNote: 'This preview mirrors the final receipt layout. Confirm to save and generate the PDF.'
  };
}

function buildSalaryPreviewReceipt(payload) {
  const validated = {
    ...payload,
    basic_salary: Number(payload.basic_salary),
    allowances: Number(payload.allowances),
    deductions: Number(payload.deductions),
    net_salary: Number(payload.net_salary)
  };

  return {
    type: 'salary',
    school: config.school.name,
    school_tagline: config.school.tagline,
    receipt_no: buildPreviewReceiptNo('SAL'),
    date: new Date().toISOString().slice(0, 10),
    employee_name: validated.employee_name,
    employee_id: validated.employee_id,
    basic_salary: validated.basic_salary,
    allowances: validated.allowances,
    deductions: validated.deductions,
    net_salary: validated.net_salary,
    month: validated.month,
    remarks: validated.remarks || '',
    rows: [
      { label: 'Employee Name', value: validated.employee_name },
      { label: 'Employee ID', value: validated.employee_id },
      { label: 'Month', value: validated.month },
      { label: 'Basic Salary', value: Number(validated.basic_salary || 0) },
      { label: 'Allowances', value: Number(validated.allowances || 0) },
      { label: 'Deductions', value: Number(validated.deductions || 0) },
      { label: 'Remarks', value: validated.remarks || '-' }
    ],
    totals: [
      { label: 'Net Salary', value: Number(validated.net_salary || 0) },
      { label: 'Status', value: 'Preview only' },
      { label: 'Receipt Type', value: 'Salary' }
    ],
    subtitle: 'Preview only. No database write or PDF generation has occurred yet.',
    footerNote: 'Confirm to save the salary record and generate the PDF receipt.'
  };
}

async function buildDashboardSummary() {
  const [feeSummary, salarySummary, recentFees, recentSalary] = await Promise.all([
    getFeeSummary(),
    getSalarySummary(),
    getRecentFees(5),
    getRecentSalary(5)
  ]);

  const mergedRecent = [...recentFees, ...recentSalary]
    .map((entry) => ({
      id: entry.id,
      type: entry.student_name ? 'fee' : 'salary',
      receiptNo: entry.receipt_no,
      name: entry.student_name || entry.employee_name,
      amount: Number(entry.amount || entry.net_salary || 0),
      date: entry.date || entry.month,
      createdAt: entry.created_at
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  return {
    totalFeesCollected: Number(feeSummary.totalFeesCollected || 0),
    totalSalaryPaid: Number(salarySummary.totalSalaryPaid || 0),
    totalFeeReceipts: Number(feeSummary.totalReceipts || 0),
    totalSalaryReceipts: Number(salarySummary.totalSalaryReceipts || 0),
    totalReceiptsGenerated: Number(feeSummary.totalReceipts || 0) + Number(salarySummary.totalSalaryReceipts || 0),
    recentTransactions: mergedRecent
  };
}

async function createFeeReceiptRecord(payload) {
  return withTransaction(async (client) => {
    const [countRows] = await client.query(
      `SELECT COUNT(*) AS total FROM fee_receipts WHERE receipt_no LIKE ?`,
      [`FEE-${dayjs(payload.date).format('YYYY')}-%`]
    );
    const receiptNo = formatReceiptNumber('FEE', Number(countRows[0].total) + 1, payload.date);
    const localPath = feePdfPath(receiptNo);

    // 1. Generate PDF (locally or use provided content)
    let pdfBuffer;
    if (payload.pdf_content) {
      // Use pre-generated content from frontend for 1:1 parity
      pdfBuffer = Buffer.from(payload.pdf_content, 'base64');
    } else {
      await generateFeePdf(
        {
          ...payload,
          receipt_no: receiptNo,
        },
        localPath
      );
      pdfBuffer = await fs.readFile(localPath);
    }

    // 3. Save to Database with BLOB content
    const id = await createFeeReceipt(client, {
      ...payload,
      receipt_no: receiptNo,
      pdf_path: `${receiptNo}.pdf`, // Keep as filename reference
      pdf_content: pdfBuffer
    });

    // 4. Clean up local file
    try { await fs.unlink(localPath); } catch (err) {}

    return { id, receiptNo, pdfPath: `${receiptNo}.pdf` };
  });
}

async function createFeeReceiptRecordWithRetry(payload) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await createFeeReceiptRecord(payload);
    } catch (error) {
      if (attempt === 4) throw error;
      if (error && (error.code === 'ER_DUP_ENTRY' || error.code === '23505')) continue;
      throw error;
    }
  }
  throw new Error('Unable to create fee receipt');
}

async function updateFeeReceiptRecord(id, payload) {
  const existing = await getFeeReceiptById(id);
  if (!existing) {
    const error = new Error('Fee receipt not found');
    error.statusCode = 404;
    throw error;
  }

  await updateFeeReceipt(id, {
    ...payload,
    pdf_path: existing.pdf_path,
    pdf_content: existing.pdf_content // Or regenerate if needed, but for now keep existing
  });

  const updated = await getFeeReceiptById(id);
  // Optional: Regenerate PDF content if fields changed? 
  // For now, assume fields are updated but PDF might need manual re-generation or handle in a separate step.
  return updated;
}

async function updateSalaryReceiptRecord(id, payload) {
  const existing = await getSalaryReceiptById(id);
  if (!existing) {
    const error = new Error('Salary receipt not found');
    error.statusCode = 404;
    throw error;
  }

  await updateSalaryReceipt(id, {
    ...payload,
    pdf_path: existing.pdf_path,
    pdf_content: existing.pdf_content
  });

  const updated = await getSalaryReceiptById(id);
  return updated;
}

async function createManualSalaryReceipt(payload) {
  return withTransaction(async (client) => {
    const year = dayjs().format('YYYY');
    const [countRows] = await client.query(
      `SELECT COUNT(*) AS total FROM salary_receipts WHERE receipt_no LIKE ?`,
      [`SAL-${year}-%`]
    );
    const receiptNo = formatReceiptNumber('SAL', Number(countRows[0].total) + 1, new Date());
    const localPath = salaryPdfPath(receiptNo);

    // 1. Generate PDF (locally or use provided content)
    let pdfBuffer;
    if (payload.pdfContent) {
      // Use pre-generated content from frontend for 1:1 parity
      pdfBuffer = Buffer.from(payload.pdfContent, 'base64');
    } else {
      await generateSalaryPdf(
        {
          ...payload,
          receipt_no: receiptNo,
          created_at: new Date()
        },
        localPath
      );
      pdfBuffer = await fs.readFile(localPath);
    }


    // 3. Save to Database with BLOB
    const id = await createSalaryReceipt(client, {
      ...payload,
      receipt_no: receiptNo,
      pdf_path: `${receiptNo}.pdf`,
      pdf_content: pdfBuffer,
      batch_id: null
    });

    // 4. Clean up local file
    try { await fs.unlink(localPath); } catch (err) {}

    return { id, receiptNo, pdfPath: `${receiptNo}.pdf` };
  });
}

async function createBulkSalaryReceipts(rows, batchId) {
  const year = dayjs().format('YYYY');
  const countRows = await require('../config/db').query(
    `SELECT COUNT(*) AS total FROM salary_receipts WHERE receipt_no LIKE ?`,
    [`SAL-${year}-%`]
  );
  
  let baseSequence = Number(countRows[0].total) + 1;
  const receiptsToGenerate = rows.map((row, i) => {
    const receiptNo = formatReceiptNumber('SAL', baseSequence + i, new Date());
    return {
      ...row,
      receipt_no: receiptNo,
      amount_in_words: toWords(Number(row.net_salary || 0)),
      created_at: new Date()
    };
  });

  // 1. Parallel PDF Generation (Outside transaction to avoid locking)
  const { setBulkProgress } = require('../utils/pdf');
  const generated = await renderBulkSalaryPdfs(receiptsToGenerate, batchId);

  // 2. Database writes in a single transaction (Loop is safer than bulk insert for now)
  const created = await withTransaction(async (client) => {
    const finalRecords = [];
    console.log(`[SERVICE] Saving ${generated.length} records to database...`);
    
    let dbCompleted = 0;
    for (const record of generated) {
      const id = await require('../models/salaryModel').createSalaryReceipt(client, {
        ...record,
        pdf_path: `${record.receipt_no}.pdf`,
        batch_id: batchId
      });

      finalRecords.push({
        id,
        ...record,
        downloadUrl: `/salary/${id}/pdf`
      });
      
      dbCompleted++;
      const dbPercent = 80 + Math.floor((dbCompleted / generated.length) * 20);
      setBulkProgress(batchId, dbPercent, `Saving to database (${dbCompleted}/${generated.length})...`);
    }
    return finalRecords;
  });

  setBulkProgress(batchId, 100, 'Generation complete!');
  return created;
}

async function ensureFileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function getFeeDownloadPayload(id) {
  const receipt = await getFeeReceiptById(id);
  if (!receipt) return null;

  // If it's a storage URL, return as is
  if (receipt.pdf_path && receipt.pdf_path.startsWith('http')) {
    return receipt;
  }

  // If it's a relative path (from our fallback), resolve it to absolute
  if (receipt.pdf_path && !path.isAbsolute(receipt.pdf_path)) {
    receipt.pdf_path = path.join(BASE_UPLOAD_DIR, receipt.pdf_path);
  }

  // Legacy local file check
  const exists = await ensureFileExists(receipt.pdf_path);
  if (!exists) {
    await generateFeePdf(receipt, receipt.pdf_path);
  }
  return receipt;
}

async function getSalaryDownloadPayload(id) {
  const receipt = await getSalaryReceiptById(id);
  if (!receipt) return null;

  // If it's a storage URL, return as is
  if (receipt.pdf_path && receipt.pdf_path.startsWith('http')) {
    return receipt;
  }

  // If it's a relative path (from our fallback), resolve it to absolute
  if (receipt.pdf_path && !path.isAbsolute(receipt.pdf_path)) {
    receipt.pdf_path = path.join(BASE_UPLOAD_DIR, receipt.pdf_path);
  }

  // Legacy local file check
  const exists = await ensureFileExists(receipt.pdf_path);
  if (!exists) {
    await generateSalaryPdf(receipt, receipt.pdf_path);
  }
  return receipt;
}

async function createZipFromBatch(batchId, outputPath) {
  const archiver = require('archiver');
  const { listSalaryByBatchIdFull } = require('../models/salaryModel');
  const receipts = await listSalaryByBatchIdFull(batchId);
  if (!receipts.length) {
    const error = new Error('Salary batch not found');
    error.statusCode = 404;
    throw error;
  }
  await ensureDirectory(outputPath);

  return new Promise(async (resolve, reject) => {
    const output = require('fs').createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 1 } }); // Level 1 for fastest zipping, PDFs are already compressed

    output.on('close', () => resolve(outputPath));
    archive.on('error', reject);
    archive.pipe(output);

    const { generateSalaryPdf, getDynamicSettings } = require('../utils/pdf');
    const dynamicSettings = await getDynamicSettings();

    for (const receipt of receipts) {
      if (receipt.pdf_content) {
        archive.append(receipt.pdf_content, { name: receipt.receipt_no + '.pdf' });
      } else {
        const buffer = await generateSalaryPdf(receipt, null, dynamicSettings);
        archive.append(buffer, { name: receipt.receipt_no + '.pdf' });
      }
    }

    archive.finalize();
  });
}

async function exportFeesToExcel() {
  const result = await listFeeReceipts({ limit: 1000000, offset: 0 });
  const data = result.rows.map(r => ({
    'Receipt No': r.receipt_no,
    'Date': r.date ? dayjs(r.date).format('YYYY-MM-DD') : '',
    'Student Name': r.student_name,
    'Parent Name': r.parent_name,
    'Class': r.class,
    'Academic Year': r.academic_year,
    'Amount': Number(r.amount),
    'Payment Mode': r.payment_mode,
    'Remarks': r.remarks || '',
    'Created At': r.created_at ? dayjs(r.created_at).format('YYYY-MM-DD HH:mm:ss') : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 15 }, { wch: 12 }, { wch: 25 }, { wch: 25 }, { wch: 10 }, 
    { wch: 15 }, { wch: 12 }, { wch: 15 }, { wch: 30 }, { wch: 20 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Fee Receipts');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

async function exportSalaryToExcel() {
  const result = await listSalaryReceipts({ limit: 1000000, offset: 0 });
  const data = result.rows.map(r => ({
    'Receipt No': r.receipt_no,
    'Employee Name': r.employee_name,
    'Employee ID': r.employee_id,
    'Month': r.month,
    'Basic Salary': Number(r.basic_salary),
    'Allowances': Number(r.allowances),
    'Deductions': Number(r.deductions),
    'Net Salary': Number(r.net_salary),
    'Remarks': r.remarks || '',
    'Created At': r.created_at ? dayjs(r.created_at).format('YYYY-MM-DD HH:mm:ss') : ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  worksheet['!cols'] = [
    { wch: 15 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, 
    { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 30 }, { wch: 20 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Salary Receipts');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

module.exports = {
  BASE_UPLOAD_DIR,
  buildDashboardSummary,
  buildFeePreviewReceipt,
  buildSalaryPreviewReceipt,
  createFeeReceiptRecordWithRetry,
  updateFeeReceiptRecord,
  createManualSalaryReceipt,
  createBulkSalaryReceipts,
  getFeeDownloadPayload,
  getSalaryDownloadPayload,
  createZipFromBatch,
  listFeeReceipts,
  listSalaryReceipts,
  getFeeReceiptById,
  getSalaryReceiptById,
  getSalaryReceiptByNo,
  getFeeReceiptByNo,
  exportFeesToExcel,
  exportSalaryToExcel,
  updateSalaryReceiptRecord
};