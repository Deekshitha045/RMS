const model = require('../models/employeeModel');

async function listEmployees(req, res) {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
    const offset = (page - 1) * limit;

    const result = await model.getEmployees({
      search: req.query.search || '',
      department: req.query.department || '',
      designation: req.query.designation || '',
      employeeType: req.query.employeeType || '',
      status: req.query.status || '',
      limit,
      offset
    });

    // Mask sensitive bank account number in lists
    const maskedRows = result.rows.map((emp) => ({
      ...emp,
      account_no_masked: emp.account_no ? `•••• •••• ${String(emp.account_no).slice(-4)}` : 'N/A'
    }));

    return res.json({
      data: maskedRows,
      pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch employees', error: error.message });
  }
}

async function getEmployee(req, res) {
  try {
    const employee = await model.getEmployeeById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    const history = await model.getEmployeeSalaryHistory(employee.employee_id);
    return res.json({ data: { ...employee, history } });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch employee details', error: error.message });
  }
}

async function createEmployee(req, res) {
  try {
    const { employee_id, name, phone, department, designation, basic_salary } = req.body;
    if (!employee_id || !name || !phone || !department || !designation) {
      return res.status(400).json({ message: 'Required employee fields are missing' });
    }
    const id = await model.createEmployee(req.body);
    return res.status(201).json({ message: 'Employee added successfully', id });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create employee' });
  }
}

async function updateEmployee(req, res) {
  try {
    await model.updateEmployee(req.params.id, req.body);
    return res.json({ message: 'Employee details updated successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to update employee' });
  }
}

async function deleteEmployee(req, res) {
  try {
    await model.deleteEmployee(req.params.id);
    return res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to delete employee' });
  }
}

module.exports = { listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee };
