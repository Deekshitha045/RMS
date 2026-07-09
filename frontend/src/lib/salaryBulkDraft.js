import * as XLSX from 'xlsx';

const BULK_DRAFT_KEY = 'school-receipt-salary-bulk-draft';
const BULK_RESULT_KEY = 'school-receipt-salary-bulk-result';

function currentMonth() {
  return new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

function money(value) {
  return Number(value || 0);
}

function readJson(key) {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

function removeJson(key) {
  sessionStorage.removeItem(key);
}

export function parseSalaryBulkWorkbook(file) {
  return file.arrayBuffer().then((buffer) => {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      return { rows: [], sheetName: '', fileName: file.name };
    }

    const sheet = workbook.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    const rows = rawRows.map((row, index) => {
      const employee_name = String(row['Employee Name'] || row.employee_name || '').trim();
      const employee_id = String(row['Employee ID'] || row.employee_id || '').trim();
      const basic_salary = money(row['Basic Salary'] ?? row.basic_salary);
      const allowances = money(row['Allowances'] ?? row.allowances ?? 0);
      const deductions = money(row['Deductions'] ?? row.deductions ?? 0);
      const month = String(row['Month'] || row.month || currentMonth()).trim();
      const netSalarySource = row['Net Salary'] ?? row.net_salary;
      const net_salary = netSalarySource === '' || netSalarySource === null || netSalarySource === undefined
        ? basic_salary + allowances - deductions
        : money(netSalarySource);
      const issues = [];

      if (!employee_name) issues.push('Employee name is required');
      else if (!/^[A-Za-z\s\.]+$/.test(employee_name)) issues.push('Employee name contains invalid characters (only letters and spaces allowed)');
      
      if (!employee_id) issues.push('Employee ID is required');
      if (!month) issues.push('Month is required');
      if ([basic_salary, allowances, deductions, net_salary].some((value) => Number.isNaN(value))) {
        issues.push('One or more numeric fields are invalid');
      }
      if (basic_salary < 0 || allowances < 0 || deductions < 0) {
        issues.push('Salary values must not be negative');
      }
      if (Math.abs((basic_salary + allowances - deductions) - net_salary) > 0.01) {
        issues.push('Net salary does not match the computed value');
      }

      return {
        rowNumber: index + 2,
        employee_name,
        employee_id,
        basic_salary,
        allowances,
        deductions,
        net_salary,
        month,
        issues
      };
    });

    return { rows, sheetName, fileName: file.name };
  });
}

export function saveBulkSalaryDraft(payload) {
  writeJson(BULK_DRAFT_KEY, payload);
}

export function loadBulkSalaryDraft() {
  return readJson(BULK_DRAFT_KEY);
}

export function clearBulkSalaryDraft() {
  removeJson(BULK_DRAFT_KEY);
  removeJson(BULK_RESULT_KEY);
}

export function saveBulkSalaryResult(payload) {
  writeJson(BULK_RESULT_KEY, payload);
}

export function loadBulkSalaryResult() {
  return readJson(BULK_RESULT_KEY);
}
