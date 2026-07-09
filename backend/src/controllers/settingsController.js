const { query } = require('../config/db');

async function getSettings(req, res) {
  try {
    const rows = await query('SELECT `key`, `value` FROM settings');
    const settings = rows.reduce((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
    res.json({ data: settings });
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    res.status(500).json({ message: 'Failed to fetch settings' });
  }
}

async function updateSetting(req, res) {
  const { key, value } = req.body;
  try {
    await query(
      `INSERT INTO settings (\`key\`, \`value\`, updated_at) 
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE \`value\` = VALUES(\`value\`), updated_at = CURRENT_TIMESTAMP`,
      [key, value]
    );
    res.json({ message: 'Setting updated successfully' });
  } catch (error) {
    console.error('Failed to update setting:', error);
    res.status(500).json({ message: 'Failed to update setting' });
  }
}

async function uploadSettingImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const { type } = req.params;
  
  try {
    // Read file and convert to Base64
    const imageBuffer = await require('fs/promises').readFile(req.file.path);
    const base64Image = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;

    // Save to Database
    await query(
      `INSERT INTO settings (\`key\`, \`value\`, updated_at) 
       VALUES (?, ?, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE \`value\` = VALUES(\`value\`), updated_at = CURRENT_TIMESTAMP`,
      [type, base64Image]
    );

    // Clean up temporary file
    try { await require('fs/promises').unlink(req.file.path); } catch (err) {}

    res.json({ 
      message: 'Image uploaded successfully', 
      path: base64Image 
    });
  } catch (error) {
    console.error('Failed to process and save image:', error);
    res.status(500).json({ message: 'Failed to process image' });
  }
}

module.exports = {
  getSettings,
  updateSetting,
  uploadSettingImage
};
