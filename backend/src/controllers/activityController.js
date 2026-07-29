const { getActivities } = require('../services/activityService');

async function listActivities(req, res) {
  try {
    const { student_id, employee_id, module, type, limit = 50, offset = 0 } = req.query;
    const scope = req.user.role === 'Parent' ? 'Parent Visible' : (req.user.role === 'Employee' ? 'Employee Visible' : 'Admin Only');

    const data = await getActivities({
      scope,
      student_id,
      employee_id,
      module,
      type,
      limit,
      offset
    });

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch activity timeline', error: error.message });
  }
}

module.exports = {
  listActivities
};
