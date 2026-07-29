const model = require('../models/auditLogModel');

async function listAuditLogs(req, res) {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 25), 1), 100);
    const offset = (page - 1) * limit;

    const result = await model.getAuditLogs({
      search: req.query.search || '',
      moduleName: req.query.module || '',
      limit,
      offset
    });

    // Provide default initial logs if empty
    if (result.rows.length === 0) {
      await model.logAuditAction({
        user_name: 'Admin',
        user_role: 'Super Admin',
        action: 'SYSTEM_BOOTSTRAP',
        module: 'System',
        record_ref: 'INIT_2026'
      });
      const updated = await model.getAuditLogs({ limit, offset });
      return res.json({
        data: updated.rows,
        pagination: { page, limit, total: updated.total, pages: Math.ceil(updated.total / limit) }
      });
    }

    return res.json({
      data: result.rows,
      pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch audit logs', error: error.message });
  }
}

module.exports = { listAuditLogs };
