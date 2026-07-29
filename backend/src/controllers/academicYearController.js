const model = require('../models/academicYearModel');

async function getYears(_req, res) {
  try {
    const data = await model.getAllAcademicYears();
    // Default seed if empty
    if (data.length === 0) {
      const currentYear = new Date().getFullYear();
      await model.createAcademicYear({
        name: `${currentYear}-${currentYear + 1}`,
        start_date: `${currentYear}-06-01`,
        end_date: `${currentYear + 1}-04-30`,
        is_active: 1,
        notes: 'Default academic year'
      });
      const updatedData = await model.getAllAcademicYears();
      return res.json({ data: updatedData });
    }
    return res.json({ data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch academic years', error: error.message });
  }
}

async function createYear(req, res) {
  try {
    const { name, start_date, end_date, is_active, notes } = req.body;
    if (!name || !start_date || !end_date) {
      return res.status(400).json({ message: 'Name, start date, and end date are required' });
    }
    const id = await model.createAcademicYear({ name, start_date, end_date, is_active, notes });
    return res.status(201).json({ message: 'Academic year created successfully', id });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create academic year' });
  }
}

async function updateYear(req, res) {
  try {
    await model.updateAcademicYear(req.params.id, req.body);
    return res.json({ message: 'Academic year updated successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to update academic year' });
  }
}

async function activateYear(req, res) {
  try {
    await model.activateAcademicYear(req.params.id);
    return res.json({ message: 'Academic year activated successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to activate academic year' });
  }
}

async function deleteYear(req, res) {
  try {
    await model.deleteAcademicYear(req.params.id);
    return res.json({ message: 'Academic year deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to delete academic year' });
  }
}

module.exports = { getYears, createYear, updateYear, activateYear, deleteYear };
