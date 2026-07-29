const { query } = require('../config/db');

async function logActivity({
  activity_type,
  title,
  description,
  actor_user_id = null,
  actor_name = 'System',
  actor_role = 'System',
  related_student_id = null,
  related_employee_id = null,
  related_receipt_id = null,
  related_payment_id = null,
  related_module = null,
  related_record_ref = null,
  icon_type = 'info',
  visibility_scope = 'Admin Only',
  metadata = null
}) {
  try {
    const metaStr = metadata ? (typeof metadata === 'string' ? metadata : JSON.stringify(metadata)) : null;
    
    await query(
      `INSERT INTO activity_timeline (
        activity_type, title, description, actor_user_id, actor_name, actor_role,
        related_student_id, related_employee_id, related_receipt_id, related_payment_id,
        related_module, related_record_ref, icon_type, visibility_scope, metadata
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        activity_type,
        title,
        description,
        actor_user_id,
        actor_name,
        actor_role,
        related_student_id,
        related_employee_id,
        related_receipt_id,
        related_payment_id,
        related_module,
        related_record_ref,
        icon_type,
        visibility_scope,
        metaStr
      ]
    );
  } catch (error) {
    console.error('Failed to log activity timeline entry:', error);
  }
}

async function getActivities({ scope = 'Admin Only', student_id = null, employee_id = null, limit = 50, offset = 0, module = null, type = null }) {
  let sql = 'SELECT * FROM activity_timeline WHERE 1=1';
  const params = [];

  if (scope === 'Parent Visible') {
    sql += ' AND visibility_scope IN ("Parent Visible", "Public Never")';
  } else if (scope === 'Employee Visible') {
    sql += ' AND visibility_scope IN ("Employee Visible", "Parent Visible")';
  }

  if (student_id) {
    sql += ' AND related_student_id = ?';
    params.push(student_id);
  }

  if (employee_id) {
    sql += ' AND related_employee_id = ?';
    params.push(employee_id);
  }

  if (module) {
    sql += ' AND related_module = ?';
    params.push(module);
  }

  if (type) {
    sql += ' AND activity_type = ?';
    params.push(type);
  }

  sql += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const rows = await query(sql, params);
  return rows;
}

module.exports = {
  logActivity,
  getActivities
};
