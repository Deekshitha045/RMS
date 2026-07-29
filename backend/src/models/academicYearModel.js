const { query } = require('../config/db');

async function getAllAcademicYears() {
  const rows = await query('SELECT * FROM academic_years ORDER BY start_date DESC');
  return rows;
}

async function getActiveAcademicYear() {
  const rows = await query('SELECT * FROM academic_years WHERE is_active = 1 LIMIT 1');
  return rows[0] || null;
}

async function createAcademicYear(data) {
  const { name, start_date, end_date, is_active = 0, notes = '' } = data;

  if (is_active) {
    await query('UPDATE academic_years SET is_active = 0, status = "Archived"');
  }

  const status = is_active ? 'Active' : 'Upcoming';

  const res = await query(
    `INSERT INTO academic_years (name, start_date, end_date, status, is_active, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, start_date, end_date, status, is_active ? 1 : 0, notes]
  );
  return res.insertId || res.lastID;
}

async function updateAcademicYear(id, data) {
  const { name, start_date, end_date, status, is_active, notes } = data;

  if (is_active) {
    await query('UPDATE academic_years SET is_active = 0, status = "Archived" WHERE id != ?', [id]);
  }

  await query(
    `UPDATE academic_years
     SET name = ?, start_date = ?, end_date = ?, status = ?, is_active = ?, notes = ?
     WHERE id = ?`,
    [name, start_date, end_date, is_active ? 'Active' : status || 'Upcoming', is_active ? 1 : 0, notes, id]
  );
}

async function activateAcademicYear(id) {
  await query('UPDATE academic_years SET is_active = 0, status = "Archived"');
  await query('UPDATE academic_years SET is_active = 1, status = "Active" WHERE id = ?', [id]);
}

async function deleteAcademicYear(id) {
  await query('DELETE FROM academic_years WHERE id = ?', [id]);
}

module.exports = {
  getAllAcademicYears,
  getActiveAcademicYear,
  createAcademicYear,
  updateAcademicYear,
  activateAcademicYear,
  deleteAcademicYear
};
