const { query, withTransaction } = require('../config/db');

async function getFeeStructures({ academicYear = '', className = '', limit = 10, offset = 0 }) {
  let sql = 'SELECT * FROM fee_structures WHERE 1=1';
  const params = [];

  if (academicYear) {
    sql += ' AND academic_year = ?';
    params.push(academicYear);
  }
  if (className) {
    sql += ' AND class_name = ?';
    params.push(className);
  }

  const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as count'), params);
  const total = countResult[0]?.count || 0;

  sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const rows = await query(sql, params);

  // Fetch items for each structure
  for (const row of rows) {
    const items = await query('SELECT * FROM fee_structure_items WHERE fee_structure_id = ?', [row.id]);
    row.items = items;
  }

  return { rows, total };
}

async function createFeeStructure(data) {
  const { academic_year, class_name, student_category = 'General', frequency = 'Monthly', due_date, items = [] } = data;

  const total_amount = items.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const res = await query(
    `INSERT INTO fee_structures (academic_year, class_name, student_category, frequency, due_date, total_amount, is_active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [academic_year, class_name, student_category, frequency, due_date || null, total_amount]
  );
  const structureId = res.insertId || res.lastID;

  for (const item of items) {
    await query(
      `INSERT INTO fee_structure_items (fee_structure_id, category_name, amount, due_date)
       VALUES (?, ?, ?, ?)`,
      [structureId, item.category_name, Number(item.amount || 0), item.due_date || null]
    );
  }

  return structureId;
}

async function deleteFeeStructure(id) {
  await query('DELETE FROM fee_structure_items WHERE fee_structure_id = ?', [id]);
  await query('DELETE FROM fee_structures WHERE id = ?', [id]);
}

async function getFeeCategories() {
  const rows = await query('SELECT * FROM fee_categories ORDER BY name ASC');
  if (rows.length === 0) {
    const defaults = [
      'Tuition Fee',
      'Admission Fee',
      'Examination Fee',
      'Laboratory Fee',
      'Library Fee',
      'Transport Fee',
      'Sports Fee',
      'Computer Fee',
      'Hostel Fee',
      'Development Fee',
      'Uniform Fee',
      'Miscellaneous Fee'
    ];
    for (const name of defaults) {
      await query('INSERT OR IGNORE INTO fee_categories (name, description) VALUES (?, ?)', [name, `${name} Category`]);
    }
    return await query('SELECT * FROM fee_categories ORDER BY name ASC');
  }
  return rows;
}

module.exports = {
  getFeeStructures,
  createFeeStructure,
  deleteFeeStructure,
  getFeeCategories
};
