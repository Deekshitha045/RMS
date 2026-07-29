const model = require('../models/feeStructureModel');

async function listStructures(req, res) {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
    const offset = (page - 1) * limit;

    const result = await model.getFeeStructures({
      academicYear: req.query.academicYear || '',
      className: req.query.class || '',
      limit,
      offset
    });

    return res.json({
      data: result.rows,
      pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch fee structures', error: error.message });
  }
}

async function createStructure(req, res) {
  try {
    const { academic_year, class_name, items } = req.body;
    if (!academic_year || !class_name || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Academic year, class, and at least one fee category item are required' });
    }
    const id = await model.createFeeStructure(req.body);
    return res.status(201).json({ message: 'Fee structure created successfully', id });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create fee structure' });
  }
}

async function deleteStructure(req, res) {
  try {
    await model.deleteFeeStructure(req.params.id);
    return res.json({ message: 'Fee structure deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to delete fee structure' });
  }
}

async function getCategories(_req, res) {
  try {
    const data = await model.getFeeCategories();
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch fee categories', error: error.message });
  }
}

module.exports = { listStructures, createStructure, deleteStructure, getCategories };
