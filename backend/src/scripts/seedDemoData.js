const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const { initializeDatabase } = require('../config/bootstrap');

async function seedDemoData() {
  console.log('🌱 Starting Comprehensive Demo Data Seeding...');

  // Ensure DB schema and columns are initialized
  await initializeDatabase();

  const hashedAdminPass = await bcrypt.hash('admin123', 12);
  const hashedParentPass = await bcrypt.hash('Parent@123', 12);

  // 1. Seed Academic Years
  console.log('  -> Seeding Academic Years...');
  const years = [
    { name: '2024-2025', start_date: '2024-06-01', end_date: '2025-04-30', status: 'Completed', is_active: 0, notes: 'Previous Academic Year' },
    { name: '2025-2026', start_date: '2025-06-01', end_date: '2026-04-30', status: 'Active', is_active: 1, notes: 'Current Active Academic Session' },
    { name: '2026-2027', start_date: '2026-06-01', end_date: '2027-04-30', status: 'Upcoming', is_active: 0, notes: 'Upcoming Academic Session' }
  ];
  for (const y of years) {
    await query(
      `INSERT OR IGNORE INTO academic_years (name, start_date, end_date, status, is_active, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [y.name, y.start_date, y.end_date, y.status, y.is_active, y.notes]
    ).catch(() => {});
  }

  // 2. Seed Users & Roles
  console.log('  -> Seeding System Users...');
  const usersToSeed = [
    { username: 'superadmin', email: 'superadmin@school.com', role: 'Super Admin', full_name: 'Super Administrator', phone: '9876500001' },
    { username: 'admin', email: 'admin@school.com', role: 'Admin', full_name: 'School Principal & Admin', phone: '9876500002' },
    { username: 'accountant', email: 'accountant@school.com', role: 'Accountant', full_name: 'Chief Accountant', phone: '9876500003' },
    { username: 'auditor', email: 'auditor@school.com', role: 'Auditor or Viewer', full_name: 'Financial Auditor', phone: '9876500004' }
  ];

  for (const u of usersToSeed) {
    await query(
      `INSERT OR IGNORE INTO users (username, email, password, role, status, full_name, phone)
       VALUES (?, ?, ?, ?, 'Active', ?, ?)`,
      [u.username, u.email, hashedAdminPass, u.role, u.full_name, u.phone]
    ).catch(() => {});
  }

  // 3. Seed Students
  console.log('  -> Seeding Students...');
  const studentsToSeed = [
    { student_id: 'STU-1001', admission_no: 'ADM-2025-1001', name: 'Rahul Sharma', gender: 'Male', dob: '2010-05-14', class: 'Class 10', section: 'A', roll_no: '101', academic_year: '2025-2026', parent_name: 'Ramesh Sharma', parent_phone: '9876543210', parent_email: 'ramesh.sharma@example.com', address: '12 MG Road, Cityville', admission_date: '2025-06-01', status: 'Active' },
    { student_id: 'STU-1002', admission_no: 'ADM-2025-1002', name: 'Priya Patel', gender: 'Female', dob: '2010-08-22', class: 'Class 10', section: 'A', roll_no: '102', academic_year: '2025-2026', parent_name: 'Suresh Patel', parent_phone: '9876543211', parent_email: 'suresh.patel@example.com', address: '45 Station Road, Cityville', admission_date: '2025-06-02', status: 'Active' },
    { student_id: 'STU-1003', admission_no: 'ADM-2025-1003', name: 'Ananya Sen', gender: 'Female', dob: '2011-02-11', class: 'Class 9', section: 'B', roll_no: '901', academic_year: '2025-2026', parent_name: 'Debasis Sen', parent_phone: '9876543212', parent_email: 'debasis.sen@example.com', address: '78 Park Avenue, Cityville', admission_date: '2025-06-05', status: 'Active' },
    { student_id: 'STU-1004', admission_no: 'ADM-2025-1004', name: 'Vikram Singh', gender: 'Male', dob: '2014-11-30', class: 'Class 5', section: 'A', roll_no: '501', academic_year: '2025-2026', parent_name: 'Kuldip Singh', parent_phone: '9876543213', parent_email: 'kuldip.singh@example.com', address: '90 Model Town, Cityville', admission_date: '2025-06-10', status: 'Active' },
    { student_id: 'STU-1005', admission_no: 'ADM-2025-1005', name: 'Riya Sharma', gender: 'Female', dob: '2013-04-18', class: 'Class 6', section: 'A', roll_no: '601', academic_year: '2025-2026', parent_name: 'Ramesh Sharma', parent_phone: '9876543210', parent_email: 'ramesh.sharma@example.com', address: '12 MG Road, Cityville', admission_date: '2025-06-01', status: 'Active' },
    { student_id: 'STU-1006', admission_no: 'ADM-2025-1006', name: 'Aarav Gupta', gender: 'Male', dob: '2012-09-05', class: 'Class 8', section: 'B', roll_no: '801', academic_year: '2025-2026', parent_name: 'Meena Gupta', parent_phone: '9876543214', parent_email: 'meena.gupta@example.com', address: '104 Green Park, Cityville', admission_date: '2025-06-12', status: 'Active' },
    { student_id: 'STU-1007', admission_no: 'ADM-2025-1007', name: 'Kavya Malhotra', gender: 'Female', dob: '2009-01-27', class: 'Class 11', section: 'Science', roll_no: '1101', academic_year: '2025-2026', parent_name: 'Vikram Malhotra', parent_phone: '9876543215', parent_email: 'vikram.malhotra@example.com', address: '15 Heights Tower, Cityville', admission_date: '2025-06-15', status: 'Active' },
    { student_id: 'STU-1008', admission_no: 'ADM-2025-1008', name: 'Aditya Verma', gender: 'Male', dob: '2008-06-19', class: 'Class 12', section: 'Commerce', roll_no: '1201', academic_year: '2025-2026', parent_name: 'Rajesh Verma', parent_phone: '9876543216', parent_email: 'rajesh.parent@example.com', address: '22 Ring Road, Cityville', admission_date: '2025-06-16', status: 'Active' },
    { student_id: 'STU-1009', admission_no: 'ADM-2025-1009', name: 'Neha Joshi', gender: 'Female', dob: '2013-10-12', class: 'Class 7', section: 'A', roll_no: '701', academic_year: '2025-2026', parent_name: 'Sunita Joshi', parent_phone: '9876543217', parent_email: 'sunita.joshi@example.com', address: '33 Civil Lines, Cityville', admission_date: '2025-06-18', status: 'Active' },
    { student_id: 'STU-1010', admission_no: 'ADM-2025-1010', name: 'Rohan Roy', gender: 'Male', dob: '2015-03-08', class: 'Class 4', section: 'B', roll_no: '401', academic_year: '2025-2026', parent_name: 'Alok Roy', parent_phone: '9876543218', parent_email: 'alok.roy@example.com', address: '55 Lake View, Cityville', admission_date: '2025-06-20', status: 'Active' },
    { student_id: 'STU-1011', admission_no: 'ADM-2025-1011', name: 'Sneha Kulkarni', gender: 'Female', dob: '2018-07-21', class: 'Class 1', section: 'A', roll_no: '101', academic_year: '2025-2026', parent_name: 'Mahesh Kulkarni', parent_phone: '9876543219', parent_email: 'mahesh.kulkarni@example.com', address: '88 Rose Colony, Cityville', admission_date: '2025-06-22', status: 'Active' },
    { student_id: 'STU-1012', admission_no: 'ADM-2025-1012', name: 'Arjun Nair', gender: 'Male', dob: '2016-12-04', class: 'Class 3', section: 'A', roll_no: '301', academic_year: '2025-2026', parent_name: 'Gopakumar Nair', parent_phone: '9876543220', parent_email: 'gopakumar.nair@example.com', address: '12 Palm Grove, Cityville', admission_date: '2025-06-25', status: 'Active' }
  ];

  for (const s of studentsToSeed) {
    await query(
      `INSERT OR IGNORE INTO students 
       (student_id, admission_no, name, gender, dob, class, section, roll_no, academic_year, parent_name, parent_phone, parent_email, address, admission_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.student_id, s.admission_no, s.name, s.gender, s.dob, s.class, s.section, s.roll_no, s.academic_year, s.parent_name, s.parent_phone, s.parent_email, s.address, s.admission_date, s.status]
    ).catch(() => {});
  }

  // 4. Seed Parent Users & Linkages
  console.log('  -> Seeding Parent Portal Accounts...');
  const parentsToSeed = [
    { parent_id: 'PAR-9001', name: 'Ramesh Sharma', email: 'ramesh.sharma@example.com', phone: '9876543210', student_ids: ['STU-1001', 'STU-1005'] },
    { parent_id: 'PAR-9002', name: 'Suresh Patel', email: 'suresh.patel@example.com', phone: '9876543211', student_ids: ['STU-1002'] },
    { parent_id: 'PAR-9003', name: 'Debasis Sen', email: 'debasis.sen@example.com', phone: '9876543212', student_ids: ['STU-1003'] },
    { parent_id: 'PAR-9004', name: 'Kuldip Singh', email: 'kuldip.singh@example.com', phone: '9876543213', student_ids: ['STU-1004'] },
    { parent_id: 'PAR-9005', name: 'Meena Gupta', email: 'meena.gupta@example.com', phone: '9876543214', student_ids: ['STU-1006'] },
    { parent_id: 'PAR-9006', name: 'Vikram Malhotra', email: 'vikram.malhotra@example.com', phone: '9876543215', student_ids: ['STU-1007'] }
  ];

  for (const p of parentsToSeed) {
    await query(
      `INSERT OR IGNORE INTO parent_users (parent_id, name, email, phone, password, status)
       VALUES (?, ?, ?, ?, ?, 'Active')`,
      [p.parent_id, p.name, p.email, p.phone, hashedParentPass]
    ).catch(() => {});

    for (const sid of p.student_ids) {
      await query(
        `INSERT OR IGNORE INTO parent_students (parent_id, student_id, relationship_type, is_primary_guardian)
         VALUES (?, ?, 'Parent', 1)`,
        [p.parent_id, sid]
      ).catch(() => {});
    }
  }

  // 5. Seed Employees & Salary Configurations
  console.log('  -> Seeding Employees & Payroll Configs...');
  const employeesToSeed = [
    { employee_id: 'EMP-201', name: 'Rajesh Verma', gender: 'Male', dob: '1985-04-12', phone: '9123456780', email: 'rajesh.verma@school.com', address: '15 Civil Lines, Cityville', department: 'Teaching', designation: 'Senior Science Teacher', employee_type: 'Teaching Staff', joining_date: '2020-07-01', basic_salary: 50000, bank_name: 'HDFC Bank', account_no: '987654321098', ifsc_code: 'HDFC0001234', pan_no: 'ABCDE1234F', status: 'Active' },
    { employee_id: 'EMP-202', name: 'Sunita Sharma', gender: 'Female', dob: '1980-09-25', phone: '9123456781', email: 'sunita.sharma@school.com', address: '88 Lake View, Cityville', department: 'Administration', designation: 'Vice Principal', employee_type: 'Administrative Staff', joining_date: '2018-05-15', basic_salary: 75000, bank_name: 'ICICI Bank', account_no: '876543210987', ifsc_code: 'ICIC0005678', pan_no: 'VWXYZ5678G', status: 'Active' },
    { employee_id: 'EMP-203', name: 'Amit Mehta', gender: 'Male', dob: '1988-11-03', phone: '9123456782', email: 'amit.mehta@school.com', address: '44 Commercial Street, Cityville', department: 'Finance', designation: 'Chief Accountant', employee_type: 'Administrative Staff', joining_date: '2021-03-10', basic_salary: 55000, bank_name: 'SBI', account_no: '765432109876', ifsc_code: 'SBIN0009988', pan_no: 'LMNOP9012K', status: 'Active' },
    { employee_id: 'EMP-204', name: 'Pooja Hegde', gender: 'Female', dob: '1992-02-14', phone: '9123456783', email: 'pooja.hegde@school.com', address: '12 Rose Valley, Cityville', department: 'Teaching', designation: 'English Lecturer', employee_type: 'Teaching Staff', joining_date: '2022-08-01', basic_salary: 42000, bank_name: 'Axis Bank', account_no: '654321098765', ifsc_code: 'UTIB0003344', pan_no: 'PQRST3456M', status: 'Active' },
    { employee_id: 'EMP-205', name: 'Suresh Nambiar', gender: 'Male', dob: '1987-07-29', phone: '9123456784', email: 'suresh.nambiar@school.com', address: '77 Tech Park Road, Cityville', department: 'IT', designation: 'IT Specialist & System Admin', employee_type: 'Technical Staff', joining_date: '2019-11-20', basic_salary: 48000, bank_name: 'HDFC Bank', account_no: '543210987654', ifsc_code: 'HDFC0001234', pan_no: 'UVWXY7890N', status: 'Active' },
    { employee_id: 'EMP-206', name: 'Deepa Menon', gender: 'Female', dob: '1990-05-18', phone: '9123456785', email: 'deepa.menon@school.com', address: '23 Green Avenue, Cityville', department: 'Teaching', designation: 'Mathematics Teacher', employee_type: 'Teaching Staff', joining_date: '2021-06-01', basic_salary: 45000, bank_name: 'Kotak Bank', account_no: '432109876543', ifsc_code: 'KKBK0001122', pan_no: 'ABCDE5678P', status: 'Active' },
    { employee_id: 'EMP-207', name: 'Ramesh Pawar', gender: 'Male', dob: '1983-12-10', phone: '9123456786', email: 'ramesh.pawar@school.com', address: '99 Sports Enclave, Cityville', department: 'Sports', designation: 'Sports Director', employee_type: 'Support Staff', joining_date: '2017-04-15', basic_salary: 38000, bank_name: 'Canara Bank', account_no: '321098765432', ifsc_code: 'CNRB0004455', pan_no: 'FGHIJ1234Q', status: 'Active' }
  ];

  for (const e of employeesToSeed) {
    await query(
      `INSERT OR IGNORE INTO employees
       (employee_id, name, gender, dob, phone, email, address, department, designation, employee_type, joining_date, basic_salary, bank_name, account_no, ifsc_code, pan_no, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [e.employee_id, e.name, e.gender, e.dob, e.phone, e.email, e.address, e.department, e.designation, e.employee_type, e.joining_date, e.basic_salary, e.bank_name, e.account_no, e.ifsc_code, e.pan_no, e.status]
    ).catch(() => {});

    await query(
      `INSERT OR IGNORE INTO salary_configurations (employee_id, basic_salary, hra, da, ta, medical_allowance, pf, tax)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [e.employee_id, e.basic_salary, e.basic_salary * 0.2, e.basic_salary * 0.1, 3000, 2000, e.basic_salary * 0.12, 2500]
    ).catch(() => {});
  }

  // 6. Seed Fee Categories & Structures
  console.log('  -> Seeding Fee Categories & Fee Structures...');
  const feeCategories = [
    'Tuition Fee', 'Term Fee', 'School Maintenance Fee', 'Computer Fee',
    'Library Fee', 'Lab Fee', 'Smart Class Fee', 'Sports & Games Fee', 'Transport Fee'
  ];
  for (const cat of feeCategories) {
    await query(`INSERT OR IGNORE INTO fee_categories (name, description) VALUES (?, ?)`, [cat, `Standard ${cat} for academic session`]).catch(() => {});
  }

  const feeStructuresToSeed = [
    { academic_year: '2025-2026', class_name: 'Class 10', total_amount: 45000, items: [
      { category_name: 'Tuition Fee', amount: 24000 },
      { category_name: 'Term Fee', amount: 6000 },
      { category_name: 'School Maintenance Fee', amount: 5000 },
      { category_name: 'Computer Fee', amount: 3000 },
      { category_name: 'Lab Fee', amount: 3000 },
      { category_name: 'Smart Class Fee', amount: 2000 },
      { category_name: 'Sports & Games Fee', amount: 2000 }
    ]},
    { academic_year: '2025-2026', class_name: 'Class 9', total_amount: 40000, items: [
      { category_name: 'Tuition Fee', amount: 22000 },
      { category_name: 'Term Fee', amount: 5000 },
      { category_name: 'School Maintenance Fee', amount: 4000 },
      { category_name: 'Computer Fee', amount: 3000 },
      { category_name: 'Lab Fee', amount: 3000 },
      { category_name: 'Smart Class Fee', amount: 1500 },
      { category_name: 'Sports & Games Fee', amount: 1500 }
    ]},
    { academic_year: '2025-2026', class_name: 'Class 5', total_amount: 30000, items: [
      { category_name: 'Tuition Fee', amount: 18000 },
      { category_name: 'Term Fee', amount: 4000 },
      { category_name: 'School Maintenance Fee', amount: 3000 },
      { category_name: 'Computer Fee', amount: 2000 },
      { category_name: 'Smart Class Fee', amount: 1500 },
      { category_name: 'Sports & Games Fee', amount: 1500 }
    ]}
  ];

  for (const fs of feeStructuresToSeed) {
    const res = await query(
      `INSERT INTO fee_structures (academic_year, class_name, total_amount) VALUES (?, ?, ?)`,
      [fs.academic_year, fs.class_name, fs.total_amount]
    ).catch(() => null);

    const structureId = res ? res.insertId || res.lastID : 1;
    if (structureId) {
      for (const item of fs.items) {
        await query(
          `INSERT INTO fee_structure_items (fee_structure_id, category_name, amount) VALUES (?, ?, ?)`,
          [structureId, item.category_name, item.amount]
        ).catch(() => {});
      }
    }
  }

  // 7. Seed Student Fee Assignments & Installments
  console.log('  -> Seeding Fee Assignments & Installments...');
  for (const s of studentsToSeed) {
    const totalFee = s.class === 'Class 10' ? 45000 : (s.class === 'Class 9' ? 40000 : 30000);
    const paidFee = s.student_id === 'STU-1001' ? 45000 : (s.student_id === 'STU-1002' ? 30000 : 15000);
    const pendingFee = Math.max(0, totalFee - paidFee);

    const assignRes = await query(
      `INSERT INTO student_fee_assignments (student_id, fee_structure_id, academic_year, total_fee, paid_amount, pending_amount, status)
       VALUES (?, 1, '2025-2026', ?, ?, ?, ?)`,
      [s.student_id, totalFee, paidFee, pendingFee, pendingFee === 0 ? 'Paid' : (paidFee > 0 ? 'Partial' : 'Pending')]
    ).catch(() => null);

    const assignId = assignRes ? assignRes.insertId || assignRes.lastID : null;

    // Create 3 Term Installments
    const instAmount = totalFee / 3;
    await query(
      `INSERT INTO fee_installments (assignment_id, student_id, installment_name, amount, due_date, paid_amount, status)
       VALUES (?, ?, 'Term 1 Installment', ?, '2025-07-15', ?, ?)`,
      [assignId, s.student_id, instAmount, Math.min(paidFee, instAmount), paidFee >= instAmount ? 'Paid' : 'Pending']
    ).catch(() => {});

    await query(
      `INSERT INTO fee_installments (assignment_id, student_id, installment_name, amount, due_date, paid_amount, status)
       VALUES (?, ?, 'Term 2 Installment', ?, '2025-11-15', ?, ?)`,
      [assignId, s.student_id, instAmount, Math.max(0, Math.min(paidFee - instAmount, instAmount)), paidFee >= instAmount * 2 ? 'Paid' : 'Pending']
    ).catch(() => {});

    await query(
      `INSERT INTO fee_installments (assignment_id, student_id, installment_name, amount, due_date, paid_amount, status)
       VALUES (?, ?, 'Term 3 Installment', ?, '2026-03-15', ?, ?)`,
      [assignId, s.student_id, instAmount, Math.max(0, paidFee - instAmount * 2), paidFee >= totalFee ? 'Paid' : 'Pending']
    ).catch(() => {});
  }

  // 8. Seed Fee Receipts
  console.log('  -> Seeding Fee Receipts...');
  const feeReceiptsToSeed = [
    { receipt_no: 'FEE-2026-0001', student_id: 'STU-1001', admission_no: 'ADM-2025-1001', student_name: 'Rahul Sharma', parent_name: 'Ramesh Sharma', class: 'Class 10', section: 'A', academic_year: '2025-2026', amount: 15000, amount_in_words: 'Fifteen Thousand Rupees Only', payment_mode: 'UPI', date: '2026-05-10', tuition_fee: 8000, term_fee: 2000, school_maintenance_fee: 2000, computer_fee: 1000, library_fee: 1000, lab_fee: 1000, remarks: 'Term 1 Fee Paid via PhonePe', pdf_path: 'uploads/FEE-2026-0001.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0002', student_id: 'STU-1001', admission_no: 'ADM-2025-1001', student_name: 'Rahul Sharma', parent_name: 'Ramesh Sharma', class: 'Class 10', section: 'A', academic_year: '2025-2026', amount: 15000, amount_in_words: 'Fifteen Thousand Rupees Only', payment_mode: 'Bank Transfer', date: '2026-06-12', tuition_fee: 8000, term_fee: 2000, school_maintenance_fee: 2000, computer_fee: 1000, library_fee: 1000, lab_fee: 1000, remarks: 'Term 2 Fee Paid via NEFT', pdf_path: 'uploads/FEE-2026-0002.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0003', student_id: 'STU-1001', admission_no: 'ADM-2025-1001', student_name: 'Rahul Sharma', parent_name: 'Ramesh Sharma', class: 'Class 10', section: 'A', academic_year: '2025-2026', amount: 15000, amount_in_words: 'Fifteen Thousand Rupees Only', payment_mode: 'Cash', date: '2026-07-20', tuition_fee: 8000, term_fee: 2000, school_maintenance_fee: 1000, computer_fee: 1000, library_fee: 1000, lab_fee: 1000, sports_games_fee: 1000, remarks: 'Term 3 Final Clearance', pdf_path: 'uploads/FEE-2026-0003.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0004', student_id: 'STU-1002', admission_no: 'ADM-2025-1002', student_name: 'Priya Patel', parent_name: 'Suresh Patel', class: 'Class 10', section: 'A', academic_year: '2025-2026', amount: 15000, amount_in_words: 'Fifteen Thousand Rupees Only', payment_mode: 'Card', date: '2026-06-05', tuition_fee: 8000, term_fee: 2000, school_maintenance_fee: 2000, computer_fee: 1500, lab_fee: 1500, remarks: 'Term 1 Fee Paid via HDFC Card', pdf_path: 'uploads/FEE-2026-0004.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0005', student_id: 'STU-1002', admission_no: 'ADM-2025-1002', student_name: 'Priya Patel', parent_name: 'Suresh Patel', class: 'Class 10', section: 'A', academic_year: '2025-2026', amount: 15000, amount_in_words: 'Fifteen Thousand Rupees Only', payment_mode: 'UPI', date: '2026-07-18', tuition_fee: 8000, term_fee: 2000, school_maintenance_fee: 2000, computer_fee: 1500, lab_fee: 1500, remarks: 'Term 2 Fee Paid', pdf_path: 'uploads/FEE-2026-0005.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0006', student_id: 'STU-1003', admission_no: 'ADM-2025-1003', student_name: 'Ananya Sen', parent_name: 'Debasis Sen', class: 'Class 9', section: 'B', academic_year: '2025-2026', amount: 13333, amount_in_words: 'Thirteen Thousand Three Hundred Thirty Three Rupees Only', payment_mode: 'Cheque', date: '2026-06-25', tuition_fee: 7333, term_fee: 2000, school_maintenance_fee: 2000, computer_fee: 1000, library_fee: 1000, remarks: 'Cheque #409102 Cleared', pdf_path: 'uploads/FEE-2026-0006.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0007', student_id: 'STU-1004', admission_no: 'ADM-2025-1004', student_name: 'Vikram Singh', parent_name: 'Kuldip Singh', class: 'Class 5', section: 'A', academic_year: '2025-2026', amount: 10000, amount_in_words: 'Ten Thousand Rupees Only', payment_mode: 'Cash', date: '2026-07-02', tuition_fee: 6000, term_fee: 2000, school_maintenance_fee: 1000, sports_games_fee: 1000, remarks: 'First Quarter Installment', pdf_path: 'uploads/FEE-2026-0007.pdf', status: 'Paid' },
    { receipt_no: 'FEE-2026-0008', student_id: 'STU-1005', admission_no: 'ADM-2025-1005', student_name: 'Riya Sharma', parent_name: 'Ramesh Sharma', class: 'Class 6', section: 'A', academic_year: '2025-2026', amount: 10000, amount_in_words: 'Ten Thousand Rupees Only', payment_mode: 'UPI', date: '2026-07-10', tuition_fee: 6000, term_fee: 2000, school_maintenance_fee: 1000, smart_class_fee: 1000, remarks: 'Sibling concession applied', pdf_path: 'uploads/FEE-2026-0008.pdf', status: 'Paid' }
  ];

  for (const r of feeReceiptsToSeed) {
    await query(
      `INSERT OR IGNORE INTO fee_receipts
       (receipt_no, student_id, admission_no, student_name, parent_name, class, section, academic_year, amount, amount_in_words, payment_mode, date, school_maintenance_fee, term_fee, tuition_fee, computer_fee, library_fee, lab_fee, smart_class_fee, sports_games_fee, remarks, pdf_path, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [r.receipt_no, r.student_id, r.admission_no, r.student_name, r.parent_name, r.class, r.section, r.academic_year, r.amount, r.amount_in_words, r.payment_mode, r.date, r.school_maintenance_fee || 0, r.term_fee || 0, r.tuition_fee || 0, r.computer_fee || 0, r.library_fee || 0, r.lab_fee || 0, r.smart_class_fee || 0, r.sports_games_fee || 0, r.remarks, r.pdf_path, r.status]
    ).catch(() => {});
  }

  // 9. Seed Salary Receipts
  console.log('  -> Seeding Salary Receipts...');
  const salaryReceiptsToSeed = [
    { receipt_no: 'SAL-2026-0001', employee_id: 'EMP-201', employee_name: 'Rajesh Verma', department: 'Teaching', designation: 'Senior Science Teacher', basic_salary: 50000, allowances: 15000, deductions: 6000, gross_salary: 65000, net_salary: 59000, month: 'May 2026', payment_method: 'Bank Transfer', transaction_ref: 'TXN-BANK-9011', remarks: 'May Salary Processed', pdf_path: 'uploads/SAL-2026-0001.pdf', amount_in_words: 'Fifty Nine Thousand Rupees Only' },
    { receipt_no: 'SAL-2026-0002', employee_id: 'EMP-201', employee_name: 'Rajesh Verma', department: 'Teaching', designation: 'Senior Science Teacher', basic_salary: 50000, allowances: 15000, deductions: 6000, gross_salary: 65000, net_salary: 59000, month: 'June 2026', payment_method: 'Bank Transfer', transaction_ref: 'TXN-BANK-9012', remarks: 'June Salary Processed', pdf_path: 'uploads/SAL-2026-0002.pdf', amount_in_words: 'Fifty Nine Thousand Rupees Only' },
    { receipt_no: 'SAL-2026-0003', employee_id: 'EMP-201', employee_name: 'Rajesh Verma', department: 'Teaching', designation: 'Senior Science Teacher', basic_salary: 50000, allowances: 15000, deductions: 6000, gross_salary: 65000, net_salary: 59000, month: 'July 2026', payment_method: 'Bank Transfer', transaction_ref: 'TXN-BANK-9013', remarks: 'July Salary Processed', pdf_path: 'uploads/SAL-2026-0003.pdf', amount_in_words: 'Fifty Nine Thousand Rupees Only' },
    { receipt_no: 'SAL-2026-0004', employee_id: 'EMP-202', employee_name: 'Sunita Sharma', department: 'Administration', designation: 'Vice Principal', basic_salary: 75000, allowances: 20000, deductions: 9000, gross_salary: 95000, net_salary: 86000, month: 'June 2026', payment_method: 'Bank Transfer', transaction_ref: 'TXN-BANK-9014', remarks: 'June Salary Processed', pdf_path: 'uploads/SAL-2026-0004.pdf', amount_in_words: 'Eighty Six Thousand Rupees Only' },
    { receipt_no: 'SAL-2026-0005', employee_id: 'EMP-202', employee_name: 'Sunita Sharma', department: 'Administration', designation: 'Vice Principal', basic_salary: 75000, allowances: 20000, deductions: 9000, gross_salary: 95000, net_salary: 86000, month: 'July 2026', payment_method: 'Bank Transfer', transaction_ref: 'TXN-BANK-9015', remarks: 'July Salary Processed', pdf_path: 'uploads/SAL-2026-0005.pdf', amount_in_words: 'Eighty Six Thousand Rupees Only' },
    { receipt_no: 'SAL-2026-0006', employee_id: 'EMP-203', employee_name: 'Amit Mehta', department: 'Finance', designation: 'Chief Accountant', basic_salary: 55000, allowances: 12000, deductions: 6500, gross_salary: 67000, net_salary: 60500, month: 'July 2026', payment_method: 'Bank Transfer', transaction_ref: 'TXN-BANK-9016', remarks: 'July Salary Processed', pdf_path: 'uploads/SAL-2026-0006.pdf', amount_in_words: 'Sixty Thousand Five Hundred Rupees Only' }
  ];

  for (const s of salaryReceiptsToSeed) {
    await query(
      `INSERT OR IGNORE INTO salary_receipts
       (receipt_no, employee_id, employee_name, department, designation, basic_salary, allowances, deductions, gross_salary, net_salary, month, payment_method, transaction_ref, remarks, pdf_path, amount_in_words, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Paid')`,
      [s.receipt_no, s.employee_id, s.employee_name, s.department, s.designation, s.basic_salary, s.allowances, s.deductions, s.gross_salary, s.net_salary, s.month, s.payment_method, s.transaction_ref, s.remarks, s.pdf_path, s.amount_in_words]
    ).catch(() => {});
  }

  // 10. Seed Discounts & Scholarships
  console.log('  -> Seeding Discounts & Concessions...');
  const discountsToSeed = [
    { name: 'Merit Scholarship 2025', discount_type: 'Percentage', value: 20, academic_year: '2025-2026', fee_category: 'Tuition Fee', reason: 'Top 5 rank holders in entrance exam', approval_status: 'Approved', approved_by: 'Principal' },
    { name: 'Sibling Concession', discount_type: 'Percentage', value: 10, academic_year: '2025-2026', fee_category: 'Tuition Fee', reason: 'Second child enrolled in school', approval_status: 'Approved', approved_by: 'Management' },
    { name: 'Staff Child Waiver', discount_type: 'Percentage', value: 50, academic_year: '2025-2026', fee_category: 'Tuition Fee', reason: 'Ward of school permanent staff member', approval_status: 'Approved', approved_by: 'Super Admin' },
    { name: 'Financial Need Grant', discount_type: 'Fixed Amount', value: 5000, academic_year: '2025-2026', fee_category: 'School Maintenance Fee', reason: 'Special financial assistance request approved', approval_status: 'Approved', approved_by: 'Trustee Board' }
  ];

  for (const d of discountsToSeed) {
    await query(
      `INSERT OR IGNORE INTO discounts (name, discount_type, value, academic_year, fee_category, reason, approval_status, approved_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.name, d.discount_type, d.value, d.academic_year, d.fee_category, d.reason, d.approval_status, d.approved_by]
    ).catch(() => {});
  }

  // 11. Seed Fee Refunds
  console.log('  -> Seeding Fee Refunds...');
  const refundsToSeed = [
    { refund_no: 'REF-2026-0001', receipt_no: 'FEE-2026-0006', student_name: 'Ananya Sen', student_id: 'STU-1003', original_amount: 15000, refund_type: 'Partial Refund', refund_amount: 2000, refund_date: '2026-06-28', refund_method: 'Bank Transfer', transaction_ref: 'REF-BANK-1001', reason: 'Excess Term fee collected inadvertently', approved_by: 'Super Admin', processed_by: 'Accountant' },
    { refund_no: 'REF-2026-0002', receipt_no: 'FEE-2026-0007', student_name: 'Vikram Singh', student_id: 'STU-1004', original_amount: 12000, refund_type: 'Transport Fee Refund', refund_amount: 1500, refund_date: '2026-07-05', refund_method: 'UPI', transaction_ref: 'REF-UPI-1002', reason: 'Discontinued transport route in Q2', approved_by: 'Admin', processed_by: 'Accountant' }
  ];

  for (const r of refundsToSeed) {
    await query(
      `INSERT OR IGNORE INTO refunds (refund_no, receipt_no, student_name, student_id, original_amount, refund_type, refund_amount, refund_date, refund_method, transaction_ref, reason, approved_by, processed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [r.refund_no, r.receipt_no, r.student_name, r.student_id, r.original_amount, r.refund_type, r.refund_amount, r.refund_date, r.refund_method, r.transaction_ref, r.reason, r.approved_by, r.processed_by]
    ).catch(() => {});
  }

  // 12. Seed Notifications
  console.log('  -> Seeding Notifications...');
  const notificationsToSeed = [
    { type: 'Fee Collection', title: 'Monthly Fee Target Achieved', message: 'July 2026 fee collection surpassed ₹5,00,000 threshold across all active classes.', is_read: 0 },
    { type: 'Pending Reminder', title: 'Overdue Fee Notice Sent', message: 'Term 1 pending fee reminders dispatched to 14 parent phone numbers via SMS.', is_read: 0 },
    { type: 'Payroll', title: 'July Payroll Completed', message: 'Salary slips generated for all 7 active staff members. Direct bank transfers initiated.', is_read: 1 },
    { type: 'System Backup', title: 'Automated Database Backup', message: 'Database snapshot school_backup_2026_07_25.sqlite successfully generated.', is_read: 1 }
  ];

  for (const n of notificationsToSeed) {
    await query(
      `INSERT OR IGNORE INTO notifications (type, title, message, is_read) VALUES (?, ?, ?, ?)`,
      [n.type, n.title, n.message, n.is_read]
    ).catch(() => {});
  }

  // 13. Seed AI Insights
  console.log('  -> Seeding AI Financial Insights...');
  const aiInsightsToSeed = [
    { insight_key: 'fee_growth_q2', title: 'Strong Revenue Growth in Q2', description: 'Fee collection increased by 18.5% compared to previous quarter due to prompt term installment payments.', category: 'Revenue', severity: 'Info', metric_name: 'Q2 Fee Revenue', current_value: '₹4,85,000', comparison_value: '₹4,09,000', percentage_change: 18.5, date_range: 'Apr 2026 - Jun 2026', explanation: 'High parent adoption of online UPI/Card payment links led to 92% on-time fee realization.', recommended_action: 'Send automated WhatsApp payment links for upcoming Term 2 dues.' },
    { insight_key: 'pending_dues_class10', title: 'Class 10 Outstanding Dues Alert', description: 'Class 10 has ₹45,000 in pending installment dues across 3 students.', category: 'Risk', severity: 'Warning', metric_name: 'Class 10 Pending Dues', current_value: '₹45,000', comparison_value: '₹15,000', percentage_change: 200, date_range: 'July 2026', explanation: 'Term 2 due date was 15 July. 3 students have pending balances exceeding 10 days.', recommended_action: 'Issue targeted SMS payment reminders to Class 10 parents.' },
    { insight_key: 'salary_budget_compliance', title: 'Payroll Expenditure Within Target', description: 'Total monthly staff salary expenses remain within 35% of monthly fee revenues.', category: 'Expense', severity: 'Success', metric_name: 'Monthly Payroll', current_value: '₹3,83,500', comparison_value: '₹3,90,000', percentage_change: -1.6, date_range: 'July 2026', explanation: 'Payroll control measures kept overtime and bonus payouts optimal.', recommended_action: 'Maintain current staff allocation without additional emergency hires.' }
  ];

  for (const ai of aiInsightsToSeed) {
    await query(
      `INSERT OR IGNORE INTO ai_insights (insight_key, title, description, category, severity, metric_name, current_value, comparison_value, percentage_change, date_range, explanation, recommended_action)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ai.insight_key, ai.title, ai.description, ai.category, ai.severity, ai.metric_name, ai.current_value, ai.comparison_value, ai.percentage_change, ai.date_range, ai.explanation, ai.recommended_action]
    ).catch(() => {});
  }

  // 14. Seed Activity Timeline
  console.log('  -> Seeding Activity Timeline...');
  const timelineActivities = [
    { activity_type: 'Fee Payment', title: 'Fee Receipt FEE-2026-0005 Generated', description: 'Accountant collected ₹15,000 via UPI for Priya Patel (Class 10-A).', actor_name: 'Chief Accountant', actor_role: 'Accountant', related_student_id: 'STU-1002', icon_type: 'payment' },
    { activity_type: 'Student Admission', title: 'New Student Enrolled: Arjun Nair', description: 'Arjun Nair admitted to Class 3-A under ADM-2025-1012.', actor_name: 'School Principal', actor_role: 'Admin', related_student_id: 'STU-1012', icon_type: 'user' },
    { activity_type: 'Payroll Processed', title: 'July Staff Salary Batch Approved', description: 'Admin approved payroll of ₹3,83,500 for 7 staff members.', actor_name: 'Super Admin', actor_role: 'Super Admin', icon_type: 'salary' },
    { activity_type: 'Backup Created', title: 'System Snapshot Backup Performed', description: 'Database backup school_backup_2026_07_25.sqlite created successfully.', actor_name: 'System', actor_role: 'System', icon_type: 'database' }
  ];

  for (const act of timelineActivities) {
    await query(
      `INSERT OR IGNORE INTO activity_timeline (activity_type, title, description, actor_name, actor_role, related_student_id, icon_type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [act.activity_type, act.title, act.description, act.actor_name, act.actor_role, act.related_student_id || null, act.icon_type]
    ).catch(() => {});
  }

  // 15. Seed Audit Logs
  console.log('  -> Seeding Audit Logs...');
  const auditLogs = [
    { user_name: 'superadmin', user_role: 'Super Admin', action: 'LOGIN', module: 'Authentication', record_ref: 'Session-8812', ip_address: '127.0.0.1' },
    { user_name: 'accountant', user_role: 'Accountant', action: 'CREATE_RECEIPT', module: 'Fee Management', record_ref: 'FEE-2026-0005', ip_address: '127.0.0.1' },
    { user_name: 'admin', user_role: 'Admin', action: 'CREATE_STUDENT', module: 'Student Management', record_ref: 'STU-1012', ip_address: '127.0.0.1' },
    { user_name: 'admin', user_role: 'Admin', action: 'APPROVE_REFUND', module: 'Refund Management', record_ref: 'REF-2026-0001', ip_address: '127.0.0.1' }
  ];

  for (const log of auditLogs) {
    await query(
      `INSERT OR IGNORE INTO audit_logs (user_name, user_role, action, module, record_ref, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [log.user_name, log.user_role, log.action, log.module, log.record_ref, log.ip_address]
    ).catch(() => {});
  }

  // 16. Seed Backups & Settings
  console.log('  -> Seeding Backups & System Settings...');
  await query(
    `INSERT OR IGNORE INTO backups (filename, file_size, created_by)
     VALUES (?, ?, ?)`,
    ['school_backup_2026_07_25.sqlite', '256 KB', 'superadmin']
  ).catch(() => {});

  const settingsToSeed = [
    { key: 'school_name', value: 'Springfield Public School' },
    { key: 'school_address', value: '123 Education Lane, Knowledge Park, Cityville' },
    { key: 'school_phone', value: '+91 98765 43210' },
    { key: 'school_email', value: 'info@springfieldpublicschool.edu' },
    { key: 'currency_symbol', value: '₹' },
    { key: 'receipt_prefix', value: 'FEE-2026-' },
    { key: 'salary_receipt_prefix', value: 'SAL-2026-' }
  ];

  for (const st of settingsToSeed) {
    await query(
      `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
      [st.key, st.value]
    ).catch(() => {});
  }

  console.log('✅ All Comprehensive Demo Data Seeded Successfully!');
}

if (require.main === module) {
  seedDemoData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDemoData };
