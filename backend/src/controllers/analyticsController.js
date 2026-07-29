const { query } = require('../config/db');

async function getAdvancedAnalytics(req, res) {
  try {
    const { academic_year, class_name, month, from_date, to_date } = req.query;

    let feeWhere = 'WHERE status != "Cancelled"';
    let assignWhere = 'WHERE 1=1';
    let salaryWhere = 'WHERE status != "Cancelled"';
    const paramsFee = [];
    const paramsAssign = [];
    const paramsSalary = [];

    if (academic_year) {
      feeWhere += ' AND academic_year = ?';
      assignWhere += ' AND academic_year = ?';
      paramsFee.push(academic_year);
      paramsAssign.push(academic_year);
    }

    if (class_name) {
      feeWhere += ' AND class = ?';
      paramsFee.push(class_name);
    }

    if (from_date && to_date) {
      feeWhere += ' AND date BETWEEN ? AND ?';
      salaryWhere += ' AND created_at BETWEEN ? AND ?';
      paramsFee.push(from_date, to_date);
      paramsSalary.push(from_date, to_date);
    }

    // 1. Fee Assignment & Collection Aggregates
    const assignRows = await query(
      `SELECT SUM(total_fee) as total_assigned, SUM(paid_amount) as total_paid, SUM(pending_amount) as total_pending FROM student_fee_assignments ${assignWhere}`,
      paramsAssign
    );
    const totalAssigned = Number(assignRows[0]?.total_assigned || 0);
    const totalPending = Number(assignRows[0]?.total_pending || 0);

    const feeReceiptRows = await query(
      `SELECT 
        SUM(amount) as total_collected,
        SUM(discount_amount) as total_discounts,
        SUM(fine_amount) as total_fines,
        SUM(CASE WHEN payment_mode IN ('Online Gateway', 'UPI', 'Card', 'Credit Card', 'Debit Card') THEN amount ELSE 0 END) as online_collected,
        SUM(CASE WHEN payment_mode NOT IN ('Online Gateway', 'UPI', 'Card', 'Credit Card', 'Debit Card') THEN amount ELSE 0 END) as offline_collected
       FROM fee_receipts ${feeWhere}`,
      paramsFee
    );

    const totalCollected = Number(feeReceiptRows[0]?.total_collected || 0);
    const totalDiscounts = Number(feeReceiptRows[0]?.total_discounts || 0);
    const totalFines = Number(feeReceiptRows[0]?.total_fines || 0);
    const onlineCollected = Number(feeReceiptRows[0]?.online_collected || 0);
    const offlineCollected = Number(feeReceiptRows[0]?.offline_collected || 0);
    const collectionRate = totalAssigned > 0 ? ((totalCollected / totalAssigned) * 100).toFixed(1) : 0;

    // 2. Refunds & Overdue
    const refundRows = await query('SELECT SUM(refund_amount) as total_refunds FROM refunds');
    const totalRefunds = Number(refundRows[0]?.total_refunds || 0);

    const today = new Date().toISOString().split('T')[0];
    const overdueRows = await query(
      `SELECT SUM(amount - paid_amount) as total_overdue, COUNT(*) as overdue_count
       FROM fee_installments 
       WHERE status != 'Paid' AND due_date < ?`,
      [today]
    );
    const totalOverdue = Number(overdueRows[0]?.total_overdue || 0);
    const overdueCount = Number(overdueRows[0]?.overdue_count || 0);

    // 3. Salary Expenses
    const salaryRows = await query(
      `SELECT SUM(net_salary) as total_salary_expense FROM salary_receipts ${salaryWhere}`,
      paramsSalary
    );
    const totalSalaryExpense = Number(salaryRows[0]?.total_salary_expense || 0);

    const netFinancialPosition = totalCollected - totalSalaryExpense - totalRefunds;

    // 4. Class Analytics Breakdown
    const classBreakdown = await query(`
      SELECT 
        s.class,
        COUNT(DISTINCT s.student_id) as total_students,
        SUM(a.total_fee) as assigned,
        SUM(a.paid_amount) as collected,
        SUM(a.pending_amount) as pending,
        SUM(CASE WHEN a.status = 'Paid' THEN 1 ELSE 0 END) as fully_paid_count,
        SUM(CASE WHEN a.status = 'Partial' THEN 1 ELSE 0 END) as partially_paid_count,
        SUM(CASE WHEN a.status = 'Pending' THEN 1 ELSE 0 END) as unpaid_count
      FROM students s
      LEFT JOIN student_fee_assignments a ON s.student_id = a.student_id
      GROUP BY s.class
      ORDER BY pending DESC
    `);

    // 5. Payment Method Breakdown
    const paymentMethods = await query(`
      SELECT payment_mode as method, COUNT(*) as count, SUM(amount) as amount
      FROM fee_receipts
      ${feeWhere}
      GROUP BY payment_mode
      ORDER BY amount DESC
    `, paramsFee);

    // 6. Overdue Age Buckets
    const ageBuckets = await query(`
      SELECT 
        SUM(CASE WHEN JULIANDAY('now') - JULIANDAY(due_date) BETWEEN 1 AND 7 THEN (amount - paid_amount) ELSE 0 END) as bucket_1_7,
        SUM(CASE WHEN JULIANDAY('now') - JULIANDAY(due_date) BETWEEN 8 AND 30 THEN (amount - paid_amount) ELSE 0 END) as bucket_8_30,
        SUM(CASE WHEN JULIANDAY('now') - JULIANDAY(due_date) BETWEEN 31 AND 60 THEN (amount - paid_amount) ELSE 0 END) as bucket_31_60,
        SUM(CASE WHEN JULIANDAY('now') - JULIANDAY(due_date) > 60 THEN (amount - paid_amount) ELSE 0 END) as bucket_over_60
      FROM fee_installments
      WHERE status != 'Paid' AND due_date < DATE('now')
    `);

    // 7. Income vs Expense Trend (Last 6 Months)
    const monthlyTrends = await query(`
      SELECT 
        STRFTIME('%Y-%m', date) as month,
        SUM(amount) as collection
      FROM fee_receipts
      WHERE status != 'Cancelled'
      GROUP BY month
      ORDER BY month DESC
      LIMIT 6
    `);

    return res.json({
      summary: {
        totalAssigned,
        totalCollected,
        collectionRate,
        totalPending,
        totalOverdue,
        overdueCount,
        totalDiscounts,
        totalFines,
        totalRefunds,
        onlineCollected,
        offlineCollected,
        totalSalaryExpense,
        netFinancialPosition
      },
      classBreakdown,
      paymentMethods,
      ageBuckets: ageBuckets[0] || {},
      monthlyTrends: monthlyTrends.reverse()
    });
  } catch (error) {
    console.error('Advanced analytics error:', error);
    return res.status(500).json({ message: 'Failed to generate financial analytics', error: error.message });
  }
}

module.exports = {
  getAdvancedAnalytics
};
