const { z } = require('zod');

const feeSchema = z.object({
  student_name: z.string().min(2),
  parent_name: z.string().min(2),
  class: z.string().min(1),
  academic_year: z.string().min(1).default(`${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`),
  amount: z.coerce.number().nonnegative(),
  amount_in_words: z.string().optional().default(''),
  payment_mode: z.enum(['Cash', 'UPI', 'Bank', 'Card', 'Cheque', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Demand Draft', 'Other']),
  date: z.string().min(1),
  school_maintenance_fee: z.coerce.number().nonnegative().default(0),
  term_fee: z.coerce.number().nonnegative().default(0),
  tuition_fee: z.coerce.number().nonnegative().default(0),
  computer_fee: z.coerce.number().nonnegative().default(0),
  library_fee: z.coerce.number().nonnegative().default(0),
  lab_fee: z.coerce.number().nonnegative().default(0),
  smart_class_fee: z.coerce.number().nonnegative().default(0),
  sports_games_fee: z.coerce.number().nonnegative().default(0),
  others_fee: z.coerce.number().nonnegative().default(0),
  remarks: z.string().optional().default('')
}).refine((data) => {
  const sum = 
    Number(data.school_maintenance_fee) + 
    Number(data.term_fee) + 
    Number(data.tuition_fee) + 
    Number(data.computer_fee) + 
    Number(data.library_fee) + 
    Number(data.lab_fee) + 
    Number(data.smart_class_fee) + 
    Number(data.sports_games_fee) + 
    Number(data.others_fee);
  // Using a small epsilon for floating point comparison safety
  return Math.abs(data.amount - sum) < 0.01;
}, {
  message: 'Total amount must exactly equal the sum of all fee breakdown categories',
  path: ['amount']
});

const salaryManualSchema = z.object({
  employee_name: z.string().min(2),
  employee_id: z.string().min(1),
  basic_salary: z.coerce.number().nonnegative(),
  allowances: z.coerce.number().nonnegative(),
  deductions: z.coerce.number().nonnegative(),
  month: z.string().min(1),
  remarks: z.string().optional().default('')
}).refine((data) => data.basic_salary + data.allowances >= data.deductions, {
  message: 'Net salary cannot be negative'
});

function validateFee(payload) {
  return feeSchema.parse(payload);
}

function validateSalaryManual(payload) {
  const parsed = salaryManualSchema.parse(payload);
  return {
    ...parsed,
    net_salary: Number(parsed.basic_salary) + Number(parsed.allowances) - Number(parsed.deductions)
  };
}

function normalizeBulkRow(row) {
  const employeeName = String(row['Employee Name'] || row.employee_name || '').trim();
  const employeeId = String(row['Employee ID'] || row.employee_id || '').trim();
  const basicSalary = Number(row['Basic Salary'] ?? row.basic_salary);
  const allowances = Number(row['Allowances'] ?? row.allowances ?? 0);
  const deductions = Number(row['Deductions'] ?? row.deductions ?? 0);
  const month = String(row['Month'] || row.month || '').trim();
  const netSalaryRaw = row['Net Salary'] ?? row.net_salary;
  const netSalary = netSalaryRaw === undefined || netSalaryRaw === null || netSalaryRaw === ''
    ? basicSalary + allowances - deductions
    : Number(netSalaryRaw);

  return {
    employee_name: employeeName,
    employee_id: employeeId,
    basic_salary: basicSalary,
    allowances,
    deductions,
    net_salary: netSalary,
    month
  };
}

function validateBulkSalaryRows(rows) {
  const errors = [];
  const normalized = [];
  const seen = new Set();

  rows.forEach((row, index) => {
    const record = normalizeBulkRow(row);
    const rowNumber = index + 2;
    const rowKey = `${record.employee_id}:${record.month}`;

    if (!record.employee_name || !record.employee_id || !record.month) {
      errors.push({ row: rowNumber, message: 'Empty field detected in required columns' });
      return;
    }

    const numericFields = ['basic_salary', 'allowances', 'deductions', 'net_salary'];
    if (numericFields.some((field) => Number.isNaN(record[field]))) {
      errors.push({ row: rowNumber, message: 'One or more numeric fields are invalid' });
      return;
    }

    if (record.basic_salary < 0 || record.allowances < 0 || record.deductions < 0) {
      errors.push({ row: rowNumber, message: 'Salary values must not be negative' });
      return;
    }

    if (Math.abs((record.basic_salary + record.allowances - record.deductions) - record.net_salary) > 0.01) {
      errors.push({ row: rowNumber, message: 'Net salary does not match the computed value' });
      return;
    }

    if (seen.has(rowKey)) {
      errors.push({ row: rowNumber, message: 'Duplicate employee and month combination in upload file' });
      return;
    }

    seen.add(rowKey);
    normalized.push(record);
  });

  return { normalized, errors };
}

module.exports = {
  validateFee,
  validateSalaryManual,
  validateBulkSalaryRows
};