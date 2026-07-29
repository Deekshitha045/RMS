const model = require('../models/discountModel');

async function getDiscounts(_req, res) {
  try {
    const data = await model.getAllDiscounts();
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch discounts', error: error.message });
  }
}

async function createDiscount(req, res) {
  try {
    const { name, discount_type, value } = req.body;
    if (!name || !discount_type || !value) {
      return res.status(400).json({ message: 'Discount name, type, and value are required' });
    }
    const id = await model.createDiscount(req.body);
    return res.status(201).json({ message: 'Discount created successfully', id });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create discount' });
  }
}

async function deleteDiscount(req, res) {
  try {
    await model.deleteDiscount(req.params.id);
    return res.json({ message: 'Discount deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to delete discount' });
  }
}

module.exports = { getDiscounts, createDiscount, deleteDiscount };
