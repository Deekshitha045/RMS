const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { config } = require('../config/env');
const { logActivity } = require('../services/activityService');

/**
 * 1. Parent Login
 */
async function parentLogin(req, res) {
  try {
    const { login, password } = req.body;
    if (!login || !password) {
      return res.status(400).json({ message: 'Email/Mobile and password are required.' });
    }

    const rows = await query(
      'SELECT * FROM parent_users WHERE (email = ? OR phone = ?) AND status = "Active"',
      [login.trim(), login.trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid parent credentials or inactive account.' });
    }

    const parent = rows[0];
    const match = await bcrypt.compare(password, parent.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid parent credentials.' });
    }

    // Update last login timestamp
    await query('UPDATE parent_users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [parent.id]);

    const token = jwt.sign(
      {
        id: parent.id,
        parent_id: parent.parent_id,
        email: parent.email,
        name: parent.name,
        role: 'Parent'
      },
      config.jwt.secret,
      { expiresIn: '7d' }
    );

    logActivity({
      activity_type: 'Parent Login',
      title: `${parent.name} logged into Parent Portal`,
      description: `Parent ${parent.name} (${parent.email}) successfully authenticated.`,
      actor_user_id: parent.parent_id,
      actor_name: parent.name,
      actor_role: 'Parent',
      visibility_scope: 'Admin Only'
    }).catch(e => console.error(e));

    return res.json({
      success: true,
      token,
      parent: {
        parent_id: parent.parent_id,
        name: parent.name,
        email: parent.email,
        phone: parent.phone,
        role: 'Parent',
        preferred_notification_channel: parent.preferred_notification_channel
      }
    });
  } catch (error) {
    console.error('Parent login error:', error);
    return res.status(500).json({ message: 'Parent authentication failed', error: error.message });
  }
}

/**
 * Helper to verify child ownership for parent user
 */
async function verifyChildOwnership(parentId, studentId) {
  const links = await query(
    'SELECT * FROM parent_students WHERE parent_id = ? AND student_id = ? AND access_status = "Active"',
    [parentId, studentId]
  );
  return links.length > 0;
}

/**
 * 2. Get Parent Profile
 */
async function getParentProfile(req, res) {
  try {
    const parentId = req.user.parent_id || req.user.username;
    const rows = await query('SELECT id, parent_id, name, email, phone, status, last_login, preferred_notification_channel FROM parent_users WHERE parent_id = ?', [parentId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Parent profile not found.' });
    }
    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch parent profile', error: error.message });
  }
}

/**
 * 3. Get Linked Children
 */
async function getLinkedChildren(req, res) {
  try {
    const parentId = req.user.parent_id || req.user.username;
    
    // Fetch children linked to parent
    const students = await query(
      `SELECT s.*, ps.relationship_type, ps.is_primary_guardian
       FROM parent_students ps
       JOIN students s ON ps.student_id = s.student_id
       WHERE ps.parent_id = ? AND ps.access_status = 'Active'`,
      [parentId]
    );

    // Calculate fee balance summary for each child
    const result = await Promise.all(
      students.map(async (student) => {
        const assigns = await query(
          'SELECT SUM(total_fee) as total_assigned, SUM(paid_amount) as total_paid, SUM(pending_amount) as total_pending FROM student_fee_assignments WHERE student_id = ?',
          [student.student_id]
        );
        const feeSummary = assigns[0] || {};
        return {
          ...student,
          total_assigned: Number(feeSummary.total_assigned || 0),
          total_paid: Number(feeSummary.total_paid || 0),
          total_pending: Number(feeSummary.total_pending || 0)
        };
      })
    );

    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch linked children', error: error.message });
  }
}

/**
 * 4. Get Child Fee Details
 */
async function getChildFeeDetails(req, res) {
  try {
    const parentId = req.user.parent_id || req.user.username;
    const { student_id } = req.params;

    if (req.user.role === 'Parent') {
      const isOwner = await verifyChildOwnership(parentId, student_id);
      if (!isOwner) {
        return res.status(403).json({ message: 'Unauthorized. You can only view details of your linked children.' });
      }
    }

    const assignments = await query(
      'SELECT * FROM student_fee_assignments WHERE student_id = ? ORDER BY id DESC',
      [student_id]
    );

    const installments = await query(
      'SELECT * FROM fee_installments WHERE student_id = ? ORDER BY due_date ASC',
      [student_id]
    );

    const receipts = await query(
      'SELECT * FROM fee_receipts WHERE student_id = ? ORDER BY date DESC',
      [student_id]
    );

    return res.json({
      student_id,
      assignments,
      installments,
      receipts
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch child fee details', error: error.message });
  }
}

/**
 * 5. Update Parent Profile
 */
async function updateParentProfile(req, res) {
  try {
    const parentId = req.user.parent_id || req.user.username;
    const { name, phone, email, password, preferred_notification_channel } = req.body;

    let updates = [];
    let params = [];

    if (name) { updates.push('name = ?'); params.push(name); }
    if (phone) { updates.push('phone = ?'); params.push(phone); }
    if (email) { updates.push('email = ?'); params.push(email); }
    if (preferred_notification_channel) { updates.push('preferred_notification_channel = ?'); params.push(preferred_notification_channel); }

    if (password && password.trim().length >= 6) {
      const hash = await bcrypt.hash(password.trim(), 12);
      updates.push('password = ?');
      params.push(hash);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No valid fields provided to update.' });
    }

    params.push(parentId);
    await query(`UPDATE parent_users SET ${updates.join(', ')} WHERE parent_id = ?`, params);

    return res.json({ success: true, message: 'Parent profile updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update parent profile', error: error.message });
  }
}

/**
 * 6. Admin Create Parent Account & Link Student
 */
async function createParentAccount(req, res) {
  try {
    const { name, email, phone, password, student_ids, relationship_type } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'Name, email, phone, and password are required.' });
    }

    const existing = await query('SELECT * FROM parent_users WHERE email = ?', [email.trim()]);
    let parentId;
    
    if (existing.length > 0) {
      parentId = existing[0].parent_id;
    } else {
      parentId = 'PAR-' + Math.floor(100000 + Math.random() * 900000);
      const hash = await bcrypt.hash(password, 12);
      await query(
        `INSERT INTO parent_users (parent_id, name, email, phone, password, status)
         VALUES (?, ?, ?, ?, ?, 'Active')`,
        [parentId, name, email.trim(), phone.trim(), hash]
      );
    }

    if (student_ids && Array.isArray(student_ids)) {
      for (const studentId of student_ids) {
        await query(
          `INSERT OR IGNORE INTO parent_students (parent_id, student_id, relationship_type, is_primary_guardian)
           VALUES (?, ?, ?, 1)`,
          [parentId, studentId, relationship_type || 'Parent']
        );
      }
    }

    return res.json({ success: true, message: 'Parent account created/updated successfully.', parent_id: parentId });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create parent account', error: error.message });
  }
}

/**
 * 7. Admin List Parent Accounts
 */
async function listParents(req, res) {
  try {
    const parents = await query('SELECT id, parent_id, name, email, phone, status, last_login, created_at FROM parent_users ORDER BY id DESC');
    
    // Attach linked children for each parent
    const result = await Promise.all(
      parents.map(async (p) => {
        const children = await query(
          `SELECT s.student_id, s.name, s.admission_no, s.class, s.section
           FROM parent_students ps
           JOIN students s ON ps.student_id = s.student_id
           WHERE ps.parent_id = ? AND ps.access_status = 'Active'`,
          [p.parent_id]
        );
        return {
          ...p,
          children
        };
      })
    );

    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to list parents', error: error.message });
  }
}

/**
 * 8. Admin Toggle Parent Account Status
 */
async function toggleParentStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status || !['Active', 'Inactive'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value. Must be Active or Inactive.' });
    }

    await query('UPDATE parent_users SET status = ? WHERE parent_id = ? OR id = ?', [status, id, id]);
    return res.json({ success: true, message: `Parent account status updated to ${status}.` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update parent status', error: error.message });
  }
}

/**
 * 9. Admin Reset Parent Password
 */
async function resetParentPassword(req, res) {
  try {
    const { id } = req.params;
    const { password } = req.body;
    if (!password || password.trim().length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const hash = await bcrypt.hash(password.trim(), 12);
    await query('UPDATE parent_users SET password = ? WHERE parent_id = ? OR id = ?', [hash, id, id]);
    return res.json({ success: true, message: 'Parent password reset successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to reset parent password', error: error.message });
  }
}

module.exports = {
  parentLogin,
  getParentProfile,
  getLinkedChildren,
  getChildFeeDetails,
  updateParentProfile,
  createParentAccount,
  listParents,
  toggleParentStatus,
  resetParentPassword
};
