const { query } = require('../config/db');

async function logAuditAction(data) {
  const { user_name = 'Admin', user_role = 'Super Admin', action, module, record_ref = '', previous_value = null, new_value = null, ip_address = '127.0.0.1', device_info = 'Web Browser' } = data;

  await query(
    `INSERT INTO audit_logs (user_name, user_role, action, module, record_ref, previous_value, new_value, ip_address, device_info)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [user_name, user_role, action, module, record_ref, previous_value, new_value, ip_address, device_info]
  ).catch(() => {});
}

async function getAuditLogs({ search = '', moduleName = '', limit = 25, offset = 0 }) {
  let sql = 'SELECT * FROM audit_logs WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (user_name LIKE ? OR action LIKE ? OR module LIKE ? OR record_ref LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }
  if (moduleName) {
    sql += ' AND module = ?';
    params.push(moduleName);
  }

  const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as count'), params);
  const total = countResult[0]?.count || 0;

  sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const rows = await query(sql, params);
  return { rows, total };
}

module.exports = { logAuditAction, getAuditLogs };
