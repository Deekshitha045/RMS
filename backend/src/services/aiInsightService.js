const { query } = require('../config/db');

async function generateFinancialInsights() {
  const insights = [];

  try {
    // 1. Highest Pending Class Insight
    const topPendingClass = await query(`
      SELECT s.class, SUM(a.pending_amount) as total_pending
      FROM students s
      JOIN student_fee_assignments a ON s.student_id = a.student_id
      GROUP BY s.class
      ORDER BY total_pending DESC
      LIMIT 1
    `);

    if (topPendingClass.length > 0 && topPendingClass[0].total_pending > 0) {
      const cls = topPendingClass[0].class;
      const pendingAmt = Number(topPendingClass[0].total_pending);
      insights.push({
        insight_key: 'highest_pending_class',
        title: `Class ${cls} has highest outstanding fees`,
        description: `Class ${cls} holds the largest pending fee balance of ₹${pendingAmt.toLocaleString('en-IN')}.`,
        category: 'Pending Fee Insights',
        severity: pendingAmt > 50000 ? 'Warning' : 'Attention',
        metric_name: 'Pending Amount',
        current_value: `₹${pendingAmt.toLocaleString('en-IN')}`,
        comparison_value: 'Class Level',
        percentage_change: null,
        date_range: 'Current Academic Year',
        explanation: `Calculated from active student fee assignments. Class ${cls} has the highest cumulative unpaid amount among all classes.`,
        recommended_action: 'Send automated due & overdue reminders to parents of students in this class.'
      });
    }

    // 2. Month-over-Month Collection Trend Insight
    const monthlyCollections = await query(`
      SELECT STRFTIME('%Y-%m', date) as month, SUM(amount) as total
      FROM fee_receipts
      WHERE status != 'Cancelled'
      GROUP BY month
      ORDER BY month DESC
      LIMIT 2
    `);

    if (monthlyCollections.length >= 2) {
      const currMonth = Number(monthlyCollections[0].total || 0);
      const prevMonth = Number(monthlyCollections[1].total || 0);
      if (prevMonth > 0) {
        const diffPct = (((currMonth - prevMonth) / prevMonth) * 100).toFixed(1);
        const isIncrease = currMonth >= prevMonth;
        insights.push({
          insight_key: 'mom_collection_trend',
          title: `Monthly Fee Collection ${isIncrease ? 'Increased' : 'Decreased'} by ${Math.abs(diffPct)}%`,
          description: `Fee collection for ${monthlyCollections[0].month} is ₹${currMonth.toLocaleString('en-IN')} compared to ₹${prevMonth.toLocaleString('en-IN')} in ${monthlyCollections[1].month}.`,
          category: 'Collection Insights',
          severity: isIncrease ? 'Positive' : (Math.abs(diffPct) > 15 ? 'Warning' : 'Attention'),
          metric_name: 'Monthly Collection',
          current_value: `₹${currMonth.toLocaleString('en-IN')}`,
          comparison_value: `₹${prevMonth.toLocaleString('en-IN')}`,
          percentage_change: Number(diffPct),
          date_range: `${monthlyCollections[1].month} vs ${monthlyCollections[0].month}`,
          explanation: `Compares total verified fee receipts collected in ${monthlyCollections[0].month} with ${monthlyCollections[1].month}. Formula: ((Current - Previous) / Previous) * 100.`,
          recommended_action: isIncrease ? 'Maintain current collection drive strategy.' : 'Review pending installment schedules and issue timely collection notices.'
        });
      }
    }

    // 3. Online Payment Adoption Insight
    const paymentModes = await query(`
      SELECT 
        SUM(CASE WHEN payment_mode IN ('Online Gateway', 'UPI', 'Card', 'Credit Card', 'Debit Card') THEN amount ELSE 0 END) as online,
        SUM(amount) as total
      FROM fee_receipts
      WHERE status != 'Cancelled'
    `);

    if (paymentModes.length > 0 && paymentModes[0].total > 0) {
      const onlineAmt = Number(paymentModes[0].online || 0);
      const totalAmt = Number(paymentModes[0].total || 0);
      const adoptionRate = ((onlineAmt / totalAmt) * 100).toFixed(1);

      insights.push({
        insight_key: 'online_payment_adoption',
        title: `Online Payment Adoption is at ${adoptionRate}%`,
        description: `Digital payments (UPI, Gateway, Card) account for ₹${onlineAmt.toLocaleString('en-IN')} out of ₹${totalAmt.toLocaleString('en-IN')} total collections.`,
        category: 'Payment Method Insights',
        severity: adoptionRate >= 50 ? 'Positive' : 'Informational',
        metric_name: 'Online Adoption Rate',
        current_value: `${adoptionRate}%`,
        comparison_value: 'Total Receipts',
        percentage_change: Number(adoptionRate),
        date_range: 'All Time',
        explanation: `Calculates percentage of digital transactions (Online Gateway, UPI, Card) against all fee receipts.`,
        recommended_action: adoptionRate < 50 ? 'Promote Parent Portal online payment links in notifications to reduce cash handling.' : 'Continue encouraging online fee payments.'
      });
    }

    // 4. Overdue Accounts Alert
    const today = new Date().toISOString().split('T')[0];
    const overdueCountRow = await query(`
      SELECT COUNT(DISTINCT student_id) as count, SUM(amount - paid_amount) as amount
      FROM fee_installments
      WHERE status != 'Paid' AND due_date < ?
    `, [today]);

    if (overdueCountRow.length > 0 && overdueCountRow[0].count > 0) {
      const count = overdueCountRow[0].count;
      const amount = Number(overdueCountRow[0].amount || 0);
      insights.push({
        insight_key: 'overdue_student_count',
        title: `${count} Students Have Overdue Fee Installments`,
        description: `Cumulative overdue balance of ₹${amount.toLocaleString('en-IN')} across ${count} student accounts past due date.`,
        category: 'Overdue Insights',
        severity: count > 20 ? 'Critical' : 'Warning',
        metric_name: 'Overdue Count',
        current_value: `${count} students`,
        comparison_value: `₹${amount.toLocaleString('en-IN')}`,
        percentage_change: null,
        date_range: 'As of Today',
        explanation: `Identifies active student installment schedules where due date has passed and remaining installment balance is greater than zero.`,
        recommended_action: 'Initiate bulk WhatsApp & Email overdue notices to affected parent accounts.'
      });
    }

    // Upsert insights into database table ai_insights
    for (const item of insights) {
      await query(
        `INSERT INTO ai_insights (
          insight_key, title, description, category, severity, metric_name, current_value,
          comparison_value, percentage_change, date_range, explanation, recommended_action, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')
        ON CONFLICT(insight_key) DO UPDATE SET
          title = excluded.title,
          description = excluded.description,
          severity = excluded.severity,
          current_value = excluded.current_value,
          comparison_value = excluded.comparison_value,
          percentage_change = excluded.percentage_change,
          explanation = excluded.explanation,
          recommended_action = excluded.recommended_action,
          generated_at = CURRENT_TIMESTAMP`,
        [
          item.insight_key,
          item.title,
          item.description,
          item.category,
          item.severity,
          item.metric_name,
          item.current_value,
          item.comparison_value,
          item.percentage_change,
          item.date_range,
          item.explanation,
          item.recommended_action
        ]
      );
    }

    return insights;
  } catch (error) {
    console.error('Error generating AI financial insights:', error);
    return [];
  }
}

async function getInsights() {
  await generateFinancialInsights();
  const rows = await query('SELECT * FROM ai_insights WHERE status != "Dismissed" ORDER BY generated_at DESC');
  return rows;
}

async function updateInsightStatus(id, status) {
  await query('UPDATE ai_insights SET status = ? WHERE id = ?', [status, id]);
}

module.exports = {
  generateFinancialInsights,
  getInsights,
  updateInsightStatus
};
