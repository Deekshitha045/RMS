const model = require('../models/studentModel');

async function listStudents(req, res) {
  try {
    const page = Math.max(Number(req.query.page || 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit || 10), 1), 100);
    const offset = (page - 1) * limit;

    const result = await model.getStudents({
      search: req.query.search || '',
      className: req.query.class || '',
      section: req.query.section || '',
      academicYear: req.query.academicYear || '',
      status: req.query.status || '',
      limit,
      offset
    });

    return res.json({
      data: result.rows,
      pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch students', error: error.message });
  }
}

async function getStudent(req, res) {
  try {
    const student = await model.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    const financial = await model.getStudentFinancialSummary(student.student_id);
    return res.json({ data: { ...student, financial } });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch student details', error: error.message });
  }
}

async function createStudent(req, res) {
  try {
    const { student_id, admission_no, name, class: className, parent_name, parent_phone, academic_year } = req.body;
    if (!student_id || !admission_no || !name || !className || !parent_name || !parent_phone || !academic_year) {
      return res.status(400).json({ message: 'Required student fields are missing' });
    }
    const id = await model.createStudent(req.body);
    return res.status(201).json({ message: 'Student added successfully', id });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to create student' });
  }
}

async function updateStudent(req, res) {
  try {
    await model.updateStudent(req.params.id, req.body);
    return res.json({ message: 'Student details updated successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to update student' });
  }
}

async function deleteStudent(req, res) {
  try {
    await model.deleteStudent(req.params.id);
    return res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Unable to delete student' });
  }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
