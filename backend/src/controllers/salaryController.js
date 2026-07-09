const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');
const { validateSalaryManual, validateBulkSalaryRows } = require('../services/validationService');
const {
  buildSalaryPreviewReceipt,
  createManualSalaryReceipt,
  createBulkSalaryReceipts,
  listSalaryReceipts,
  getSalaryReceiptById,
  getSalaryDownloadPayload,
  createZipFromBatch,
  exportSalaryToExcel,
  updateSalaryReceiptRecord,
  BASE_UPLOAD_DIR
} = require('../services/receiptService');

function respondWithError(res, error, fallbackMessage) {
  const statusCode = error.statusCode || 400;
  return res.status(statusCode).json({ message: error.message || fallbackMessage });
}

async function previewManualSalary(req, res) {
  try {
    const payload = validateSalaryManual(req.body);
    return res.json({ message: 'Salary preview generated successfully', data: buildSalaryPreviewReceipt(payload) });
  } catch (error) {
    return respondWithError(res, error, 'Unable to preview salary receipt');
  }
}

async function createManualSalary(req, res) {
  try {
    const payload = validateSalaryManual(req.body);
    const result = await createManualSalaryReceipt(payload);
    const record = await getSalaryReceiptById(result.id);
    return res.status(201).json({
      message: 'Salary receipt created successfully',
      data: record,
      downloadUrl: `/salary/${record.id}/pdf`
    });
  } catch (error) {
    return respondWithError(res, error, 'Unable to create salary receipt');
  }
}

async function updateSalary(req, res) {
  try {
    const payload = validateSalaryManual(req.body);
    const updated = await updateSalaryReceiptRecord(req.params.id, payload);
    return res.json({ message: 'Salary receipt updated successfully', data: updated });
  } catch (error) {
    return respondWithError(res, error, 'Unable to update salary receipt');
  }
}

async function bulkGenerateSalary(req, res) {
  try {
    const incomingRows = Array.isArray(req.body) ? req.body : req.body.rows;
    if (!Array.isArray(incomingRows) || incomingRows.length === 0) {
      return res.status(400).json({ message: 'Salary rows are required' });
    }

    const { normalized, errors } = validateBulkSalaryRows(incomingRows);
    if (errors.length > 0) {
      return res.status(400).json({
        message: 'Bulk salary validation failed',
        errors,
        preview: normalized
      });
    }

    const startTime = Date.now();
    const batchId = req.body.batchId || `batch-${Date.now()}`;
    console.log(`[BULK] Received Request. BatchID: ${batchId}, Rows: ${normalized.length}`);
    const created = await createBulkSalaryReceipts(normalized, batchId);
    console.log(`[BULK] Successfully created ${created.length} records in DB.`);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    return res.status(201).json({
      message: `Successfully generated ${created.length} receipts in ${duration} seconds.`,
      batchId,
      batchDownloadUrl: `/salary/batch/${batchId}/download`,
      count: created.length,
      duration,
      files: created.map((record) => ({
        id: record.id,
        receipt_no: record.receipt_no,
        employee_name: record.employee_name,
        employee_id: record.employee_id,
        month: record.month,
        downloadUrl: record.downloadUrl
      })),
      data: created
    });
  } catch (error) {
    return respondWithError(res, error, 'Unable to generate bulk salary receipts');
  }
}

async function uploadSalary(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Upload file is required' });
  }

  const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' });
  const { normalized, errors } = validateBulkSalaryRows(rows);

  if (errors.length > 0) {
    return res.status(400).json({
      message: 'Bulk upload validation failed',
      errors,
      preview: normalized
    });
  }

  if (String(req.body.confirm).toLowerCase() !== 'true') {
    return res.json({
      message: 'Preview generated successfully',
      preview: normalized,
      totalRows: normalized.length
    });
  }

  const batchId = crypto.randomUUID();
  const created = await createBulkSalaryReceipts(normalized, batchId);

  return res.status(201).json({
    message: 'Bulk salary receipts created successfully',
    batchId,
    count: created.length,
    data: created
  });
}

async function getSalary(req, res) {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
  const offset = (page - 1) * limit;
  const result = await listSalaryReceipts({
    search: req.query.search || '',
    month: req.query.month || '',
    limit,
    offset
  });

  return res.json({
    data: result.rows,
    pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
  });
}

async function getSalaryById(req, res) {
  const salary = await getSalaryReceiptById(req.params.id);
  if (!salary) {
    return res.status(404).json({ message: 'Salary receipt not found' });
  }
  return res.json({ data: salary });
}

async function downloadSalaryPdf(req, res) {
  const salary = await getSalaryReceiptById(req.params.id);
  if (!salary) {
    return res.status(404).json({ message: 'Salary receipt not found' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${salary.receipt_no}.pdf`);
  
  if (salary.pdf_content) {
    return res.send(salary.pdf_content);
  }

  const { generateSalaryPdf } = require('../utils/pdf');
  const buffer = await generateSalaryPdf(salary);
  return res.send(buffer);
}

async function downloadSalaryBatch(req, res) {
  const { batchId } = req.params;
  const zipPath = path.join(BASE_UPLOAD_DIR, 'salary', 'batches', `${batchId}.zip`);
  await createZipFromBatch(batchId, zipPath);
  return res.download(zipPath, `${batchId}.zip`);
}

async function getBatchProgress(req, res) {
  const { getBulkProgress } = require('../utils/pdf');
  const status = getBulkProgress(req.params.batchId);
  return res.json(status);
}

async function exportSalaryExcel(req, res) {
  try {
    const buffer = await exportSalaryToExcel();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=salary-receipts.xlsx');
    return res.send(buffer);
  } catch (error) {
    return respondWithError(res, error, 'Unable to export salary receipts');
  }
}

module.exports = { 
  previewManualSalary, 
  createManualSalary, 
  bulkGenerateSalary, 
  uploadSalary, 
  getSalary, 
  getSalaryById, 
  downloadSalaryPdf, 
  downloadSalaryBatch,
  getBatchProgress,
  exportSalaryExcel,
  updateSalary
};