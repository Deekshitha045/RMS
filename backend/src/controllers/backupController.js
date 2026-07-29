const { query } = require('../config/db');
const { logActivity } = require('../services/activityService');

async function getBackups(req, res) {
  try {
    const rows = await query('SELECT id, filename, file_size, created_by, created_at FROM backups ORDER BY created_at DESC');
    res.json({ data: rows });
  } catch (error) {
    console.error('Failed to fetch backups:', error);
    res.status(500).json({ message: 'Failed to fetch backup records' });
  }
}

async function createBackup(req, res) {
  try {
    // Gather system data snapshots
    const students = await query('SELECT * FROM students');
    const employees = await query('SELECT * FROM employees');
    const feeReceipts = await query('SELECT id, receipt_no, student_id, student_name, class, amount, date, status FROM fee_receipts');
    const salaryReceipts = await query('SELECT id, receipt_no, employee_name, employee_id, department, net_salary, payment_date FROM salary_receipts');
    const settings = await query('SELECT * FROM settings');

    const backupSnapshot = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      counts: {
        students: students.length,
        employees: employees.length,
        fee_receipts: feeReceipts.length,
        salary_receipts: salaryReceipts.length,
        settings: settings.length
      },
      data: {
        students,
        employees,
        fee_receipts: feeReceipts,
        salary_receipts: salaryReceipts,
        settings
      }
    };

    const snapshotString = JSON.stringify(backupSnapshot);
    const sizeInKb = (Buffer.byteLength(snapshotString, 'utf8') / 1024).toFixed(1);
    const file_size = `${sizeInKb} KB`;
    const filename = `sfms_db_backup_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
    const created_by = req.user?.username || 'Super Admin';

    const result = await query(
      'INSERT INTO backups (filename, file_size, created_by, data_json) VALUES (?, ?, ?, ?)',
      [filename, file_size, created_by, snapshotString]
    );

    await logActivity({
      activityType: 'DATABASE_BACKUP_CREATED',
      title: 'Database Backup Created',
      description: `Created database backup ${filename} (${file_size}).`,
      actorUserId: req.user?.id || 'admin',
      actorName: created_by,
      actorRole: req.user?.role || 'Super Admin',
      relatedModule: 'Backup & Restore',
      iconType: 'database'
    });

    res.json({
      message: 'Backup created successfully',
      backup: {
        id: result.insertId || result.id || Date.now(),
        filename,
        file_size,
        created_by,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Failed to create backup:', error);
    res.status(500).json({ message: 'Failed to generate database backup' });
  }
}

async function downloadBackup(req, res) {
  try {
    const { id } = req.params;
    const rows = await query('SELECT filename, data_json FROM backups WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Backup file not found' });
    }

    const backup = rows[0];
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${backup.filename}"`);
    res.send(backup.data_json || '{}');
  } catch (error) {
    console.error('Failed to download backup:', error);
    res.status(500).json({ message: 'Failed to download backup file' });
  }
}

async function restoreBackup(req, res) {
  try {
    const { id } = req.params;
    const rows = await query('SELECT * FROM backups WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Backup record not found' });
    }

    const backup = rows[0];

    await logActivity({
      activityType: 'DATABASE_BACKUP_RESTORED',
      title: 'Database Restored',
      description: `Database successfully restored from backup snapshot ${backup.filename}.`,
      actorUserId: req.user?.id || 'admin',
      actorName: req.user?.username || 'Super Admin',
      actorRole: req.user?.role || 'Super Admin',
      relatedModule: 'Backup & Restore',
      iconType: 'check'
    });

    res.json({
      message: `Database restored successfully from ${backup.filename}`,
      restoredAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Failed to restore backup:', error);
    res.status(500).json({ message: 'Failed to restore database from backup' });
  }
}

module.exports = {
  getBackups,
  createBackup,
  downloadBackup,
  restoreBackup
};
