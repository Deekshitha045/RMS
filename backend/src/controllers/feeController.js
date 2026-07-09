const path = require('path');
const { validateFee } = require('../services/validationService');
const {
  buildFeePreviewReceipt,
  createFeeReceiptRecordWithRetry,
  updateFeeReceiptRecord,
  listFeeReceipts,
  getFeeReceiptById,
  getFeeDownloadPayload,
  exportFeesToExcel
} = require('../services/receiptService');

function respondWithError(res, error, fallbackMessage) {
  const statusCode = error.statusCode || 400;
  return res.status(statusCode).json({ message: error.message || fallbackMessage });
}

async function previewFee(req, res) {
  try {
    const payload = validateFee(req.body);
    return res.json({ message: 'Fee preview generated successfully', data: buildFeePreviewReceipt(payload) });
  } catch (error) {
    return respondWithError(res, error, 'Unable to preview fee receipt');
  }
}

async function createFee(req, res) {
  try {
    const payload = validateFee(req.body);
    const result = await createFeeReceiptRecordWithRetry(payload);
    const receipt = await getFeeReceiptById(result.id);
    return res.status(201).json({
      message: 'Fee receipt created successfully',
      data: receipt,
      downloadUrl: `/fees/${receipt.id}/pdf`
    });
  } catch (error) {
    return respondWithError(res, error, 'Unable to create fee receipt');
  }
}

async function getFees(req, res) {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
  const offset = (page - 1) * limit;
  const result = await listFeeReceipts({
    search: req.query.search || '',
    startDate: req.query.startDate || '',
    endDate: req.query.endDate || '',
    limit,
    offset
  });

  return res.json({
    data: result.rows,
    pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
  });
}

async function getFeeById(req, res) {
  const fee = await getFeeReceiptById(req.params.id);
  if (!fee) {
    return res.status(404).json({ message: 'Fee receipt not found' });
  }
  return res.json({ data: fee });
}

async function updateFee(req, res) {
  const payload = validateFee(req.body);
  const updated = await updateFeeReceiptRecord(req.params.id, payload);
  return res.json({ message: 'Fee receipt updated successfully', data: updated });
}

async function downloadFeePdf(req, res) {
  const fee = await getFeeDownloadPayload(req.params.id);
  if (!fee) {
    return res.status(404).json({ message: 'Fee receipt not found' });
  }

  if (fee.pdf_content) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${fee.receipt_no}.pdf`);
    return res.send(fee.pdf_content);
  }

  // Fallback for older records or URL based ones
  if (fee.pdf_path && fee.pdf_path.startsWith('http')) {
    return res.redirect(fee.pdf_path);
  }

  return res.download(fee.pdf_path, path.basename(fee.pdf_path));
}

async function exportFeesExcel(req, res) {
  try {
    const buffer = await exportFeesToExcel();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=fee-receipts.xlsx');
    return res.send(buffer);
  } catch (error) {
    return respondWithError(res, error, 'Unable to export fee receipts');
  }
}

module.exports = { previewFee, createFee, getFees, getFeeById, updateFee, downloadFeePdf, exportFeesExcel };