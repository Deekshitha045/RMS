const { buildDashboardSummary } = require('../services/receiptService');

// Simple in-memory cache for dashboard data
let cacheData = null;
let lastFetchTime = 0;
const CACHE_TTL = 30 * 1000; // 30 seconds

async function getDashboardSummary(_req, res) {
  const now = Date.now();
  
  if (cacheData && (now - lastFetchTime < CACHE_TTL)) {
    console.log('[CACHE] Serving dashboard from memory');
    return res.json(cacheData);
  }

  const summary = await buildDashboardSummary();
  cacheData = summary;
  lastFetchTime = now;
  
  return res.json(summary);
}

module.exports = { getDashboardSummary };