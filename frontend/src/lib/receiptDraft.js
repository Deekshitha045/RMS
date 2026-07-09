const FEE_DRAFT_KEY = 'school-receipt-fee-draft';
const FEE_PREVIEW_KEY = 'school-receipt-fee-preview';
const SALARY_DRAFT_KEY = 'school-receipt-salary-draft';
const SALARY_PREVIEW_KEY = 'school-receipt-salary-preview';

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

function currentMonth() {
  return new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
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

export function buildDefaultFeeForm() {
  return {
    student_name: '',
    parent_name: '',
    class: '',
    academic_year: `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`,
    amount: '',
    amount_in_words: '',
    payment_mode: 'Cash',
    date: todayDate(),
    school_maintenance_fee: '',
    term_fee: '',
    tuition_fee: '',
    computer_fee: '',
    library_fee: '',
    lab_fee: '',
    smart_class_fee: '',
    sports_games_fee: '',
    others_fee: '',
    remarks: ''
  };
}

export function buildDefaultSalaryForm() {
  return {
    employee_name: '',
    employee_id: '',
    basic_salary: '',
    allowances: 0,
    deductions: 0,
    month: currentMonth(),
    remarks: ''
  };
}

export function normalizeFeeForm(source = {}) {
  return {
    student_name: source.student_name || '',
    parent_name: source.parent_name || '',
    class: source.class || '',
    academic_year: source.academic_year || `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`,
    amount: source.amount ?? '',
    amount_in_words: source.amount_in_words || '',
    payment_mode: source.payment_mode || 'Cash',
    date: String(source.date || todayDate()).slice(0, 10),
    school_maintenance_fee: source.school_maintenance_fee ?? '',
    term_fee: source.term_fee ?? '',
    tuition_fee: source.tuition_fee ?? '',
    computer_fee: source.computer_fee ?? '',
    library_fee: source.library_fee ?? '',
    lab_fee: source.lab_fee ?? '',
    smart_class_fee: source.smart_class_fee ?? '',
    sports_games_fee: source.sports_games_fee ?? '',
    others_fee: source.others_fee ?? '',
    remarks: source.remarks || ''
  };
}

export function normalizeSalaryForm(source = {}) {
  return {
    employee_name: source.employee_name || '',
    employee_id: source.employee_id || '',
    basic_salary: source.basic_salary ?? '',
    allowances: source.allowances ?? 0,
    deductions: source.deductions ?? 0,
    month: source.month || currentMonth(),
    remarks: source.remarks || ''
  };
}

export function saveFeeDraft(value) {
  writeJson(FEE_DRAFT_KEY, normalizeFeeForm(value));
}

export function loadFeeDraft() {
  return readJson(FEE_DRAFT_KEY);
}

export function clearFeeDraft() {
  removeJson(FEE_DRAFT_KEY);
  removeJson(FEE_PREVIEW_KEY);
}

export function saveFeePreview(value) {
  writeJson(FEE_PREVIEW_KEY, value);
}

export function loadFeePreview() {
  return readJson(FEE_PREVIEW_KEY);
}

export function saveSalaryDraft(value) {
  writeJson(SALARY_DRAFT_KEY, normalizeSalaryForm(value));
}

export function loadSalaryDraft() {
  return readJson(SALARY_DRAFT_KEY);
}

export function clearSalaryDraft() {
  removeJson(SALARY_DRAFT_KEY);
  removeJson(SALARY_PREVIEW_KEY);
}

export function saveSalaryPreview(value) {
  writeJson(SALARY_PREVIEW_KEY, value);
}

export function loadSalaryPreview() {
  return readJson(SALARY_PREVIEW_KEY);
}
