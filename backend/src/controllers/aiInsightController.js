const { getInsights, updateInsightStatus, generateFinancialInsights } = require('../services/aiInsightService');

async function listInsights(req, res) {
  try {
    const data = await getInsights();
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch financial insights', error: error.message });
  }
}

async function refreshInsights(req, res) {
  try {
    const data = await generateFinancialInsights();
    return res.json({ success: true, count: data.length, insights: data });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to refresh financial insights', error: error.message });
  }
}

async function setInsightStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['Active', 'Reviewed', 'Dismissed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    await updateInsightStatus(id, status);
    return res.json({ success: true, message: `Insight updated to ${status}` });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update insight status', error: error.message });
  }
}

module.exports = {
  listInsights,
  refreshInsights,
  setInsightStatus
};
