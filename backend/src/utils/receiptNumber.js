const dayjs = require('dayjs');

function formatReceiptNumber(prefix, id, date = new Date()) {
  const year = dayjs(date).format('YYYY');
  const serial = String(id).padStart(4, '0');
  return `${prefix}-${year}-${serial}`;
}

module.exports = { formatReceiptNumber };