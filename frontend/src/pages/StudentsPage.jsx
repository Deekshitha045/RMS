import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { Users, Plus, Edit, Eye, Trash2, CheckCircle, XCircle, Download, X, AlertCircle } from 'lucide-react';

export default function StudentsPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [filters, setFilters] = useState({ class: '', section: '', academicYear: '', status: '' });
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, studentId: null });

  const [formData, setFormData] = useState({
    student_id: '',
    admission_no: '',
    name: '',
    gender: 'Male',
    dob: '',
    class: 'Class 10',
    section: 'A',
    roll_no: '',
    academic_year: '2025-2026',
    parent_name: '',
    parent_phone: '',
    parent_email: '',
    address: '',
    admission_date: new Date().toISOString().slice(0, 10),
    status: 'Active'
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
  }, [pagination.page, pagination.limit, filters, search]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        class: filters.class,
        section: filters.section,
        academicYear: filters.academicYear,
        status: filters.status
      }).toString();

      const res = await api.get(`/students?${queryParams}`);
      setStudents(res.data.data || []);
      setPagination((prev) => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (student = null) => {
    setError('');
    if (student) {
      setEditingStudent(student);
      setFormData({
        student_id: student.student_id,
        admission_no: student.admission_no,
        name: student.name,
        gender: student.gender || 'Male',
        dob: student.dob ? String(student.dob).slice(0, 10) : '',
        class: student.class,
        section: student.section || 'A',
        roll_no: student.roll_no || '',
        academic_year: student.academic_year,
        parent_name: student.parent_name,
        parent_phone: student.parent_phone,
        parent_email: student.parent_email || '',
        address: student.address || '',
        admission_date: student.admission_date ? String(student.admission_date).slice(0, 10) : '',
        status: student.status || 'Active'
      });
    } else {
      setEditingStudent(null);
      const randomNo = Math.floor(1000 + Math.random() * 9000);
      setFormData({
        student_id: `STU-${randomNo}`,
        admission_no: `ADM-2026-${randomNo}`,
        name: '',
        gender: 'Male',
        dob: '',
        class: 'Class 10',
        section: 'A',
        roll_no: '',
        academic_year: '2025-2026',
        parent_name: '',
        parent_phone: '',
        parent_email: '',
        address: '',
        admission_date: new Date().toISOString().slice(0, 10),
        status: 'Active'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingStudent) {
        await api.put(`/students/${editingStudent.id}`, formData);
      } else {
        await api.post('/students', formData);
      }
      setIsModalOpen(false);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save student details');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${confirmDialog.studentId}`);
      setConfirmDialog({ isOpen: false, studentId: null });
      fetchStudents();
    } catch (err) {
      alert('Unable to delete student record');
    }
  };

  const exportStudentsCSV = () => {
    if (students.length === 0) return;
    const headers = ['Student ID', 'Admission No', 'Name', 'Class', 'Section', 'Parent Name', 'Parent Phone', 'Status'];
    const rows = students.map((s) => [s.student_id, s.admission_no, s.name, s.class, s.section, s.parent_name, s.parent_phone, s.status]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'students_list.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      header: 'Student Info',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs shrink-0">
            {row.name.charAt(0)}
          </div>
          <div>
            <span className="font-bold text-slate-900 text-sm block hover:text-purple-600 cursor-pointer" onClick={() => navigate(`/students/${row.id}`)}>
              {row.name}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {row.student_id} • Adm: {row.admission_no}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Class / Sec',
      key: 'class',
      render: (row) => (
        <span className="font-semibold text-slate-800 text-xs">
          {row.class} - {row.section}
        </span>
      )
    },
    {
      header: 'Parent Contact',
      key: 'parent_phone',
      render: (row) => (
        <div>
          <p className="text-xs font-bold text-slate-800">{row.parent_name}</p>
          <p className="text-[11px] font-semibold text-slate-500">{row.parent_phone}</p>
        </div>
      )
    },
    {
      header: 'Academic Year',
      key: 'academic_year',
      render: (row) => <span className="text-xs font-semibold text-slate-600">{row.academic_year}</span>
    },
    {
      header: 'Status',
      key: 'status',
      render: (row) => {
        const badgeColors = {
          Active: 'bg-emerald-100 text-emerald-700',
          Inactive: 'bg-slate-100 text-slate-600',
          Graduated: 'bg-blue-100 text-blue-700',
          Transferred: 'bg-amber-100 text-amber-700'
        };
        return (
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${badgeColors[row.status] || badgeColors.Active}`}>
            {row.status}
          </span>
        );
      }
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => navigate(`/students/${row.id}`)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-all"
            title="View Profile"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleOpenModal(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => setConfirmDialog({ isOpen: true, studentId: row.id })}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Student Management</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Maintain student admission records, class assignments, and financial profiles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportStudentsCSV}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
          >
            <Plus size={16} /> Add Student
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={students}
        isLoading={loading}
        totalItems={pagination.total}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        onSearchChange={(q) => setSearch(q)}
        searchPlaceholder="Search student name, ID, admission no, parent phone..."
        filters={[
          {
            key: 'class',
            label: 'All Classes',
            options: [
              { label: 'Class 1', value: 'Class 1' },
              { label: 'Class 5', value: 'Class 5' },
              { label: 'Class 9', value: 'Class 9' },
              { label: 'Class 10', value: 'Class 10' }
            ]
          },
          {
            key: 'status',
            label: 'All Statuses',
            options: [
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
              { label: 'Graduated', value: 'Graduated' },
              { label: 'Transferred', value: 'Transferred' }
            ]
          }
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
      />

      {/* Add / Edit Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6 space-y-4 my-8 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingStudent ? 'Edit Student Details' : 'Add New Student'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Student ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.student_id}
                    onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Admission Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.admission_no}
                    onChange={(e) => setFormData({ ...formData, admission_no: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Class *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Class 10"
                    value={formData.class}
                    onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Section</label>
                  <input
                    type="text"
                    value={formData.section}
                    onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Roll Number</label>
                  <input
                    type="text"
                    value={formData.roll_no}
                    onChange={(e) => setFormData({ ...formData, roll_no: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Parent / Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.parent_name}
                    onChange={(e) => setFormData({ ...formData, parent_name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Parent Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.parent_phone}
                    onChange={(e) => setFormData({ ...formData, parent_phone: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Academic Year</label>
                  <input
                    type="text"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Student Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Transferred">Transferred</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 shadow-md"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, studentId: null })}
        onConfirm={handleDelete}
        title="Delete Student Record"
        message="Are you sure you want to permanently remove this student from the system?"
        type="danger"
      />
    </div>
  );
}
