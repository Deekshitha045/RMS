import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { UserCheck, Plus, Edit, Eye, Trash2, Download, X, AlertCircle } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0 });
  const [filters, setFilters] = useState({ department: '', employeeType: '', status: '' });
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, employeeId: null });

  const [formData, setFormData] = useState({
    employee_id: '',
    name: '',
    gender: 'Male',
    dob: '',
    phone: '',
    email: '',
    address: '',
    department: 'Teaching',
    designation: 'Senior Teacher',
    employee_type: 'Teaching Staff',
    joining_date: new Date().toISOString().slice(0, 10),
    basic_salary: 35000,
    bank_name: 'HDFC Bank',
    account_no: '1234567890',
    ifsc_code: 'HDFC0001234',
    pan_no: 'ABCDE1234F',
    status: 'Active'
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, [pagination.page, pagination.limit, filters, search]);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        search,
        department: filters.department,
        employeeType: filters.employeeType,
        status: filters.status
      }).toString();

      const res = await api.get(`/employees?${queryParams}`);
      setEmployees(res.data.data || []);
      setPagination((prev) => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (emp = null) => {
    setError('');
    if (emp) {
      setEditingEmployee(emp);
      setFormData({
        employee_id: emp.employee_id,
        name: emp.name,
        gender: emp.gender || 'Male',
        dob: emp.dob ? String(emp.dob).slice(0, 10) : '',
        phone: emp.phone,
        email: emp.email || '',
        address: emp.address || '',
        department: emp.department || 'Teaching',
        designation: emp.designation || 'Teacher',
        employee_type: emp.employee_type || 'Teaching Staff',
        joining_date: emp.joining_date ? String(emp.joining_date).slice(0, 10) : '',
        basic_salary: emp.basic_salary || 0,
        bank_name: emp.bank_name || '',
        account_no: emp.account_no || '',
        ifsc_code: emp.ifsc_code || '',
        pan_no: emp.pan_no || '',
        status: emp.status || 'Active'
      });
    } else {
      setEditingEmployee(null);
      const randomNo = Math.floor(100 + Math.random() * 900);
      setFormData({
        employee_id: `EMP-${randomNo}`,
        name: '',
        gender: 'Male',
        dob: '',
        phone: '',
        email: '',
        address: '',
        department: 'Teaching',
        designation: 'Teacher',
        employee_type: 'Teaching Staff',
        joining_date: new Date().toISOString().slice(0, 10),
        basic_salary: 35000,
        bank_name: 'HDFC Bank',
        account_no: '9876543210',
        ifsc_code: 'HDFC0001234',
        pan_no: 'ABCDE1234F',
        status: 'Active'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee.id}`, formData);
      } else {
        await api.post('/employees', formData);
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save employee record');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/employees/${confirmDialog.employeeId}`);
      setConfirmDialog({ isOpen: false, employeeId: null });
      fetchEmployees();
    } catch (err) {
      alert('Unable to delete employee record');
    }
  };

  const columns = [
    {
      header: 'Employee Info',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
            {row.name.charAt(0)}
          </div>
          <div>
            <span className="font-bold text-slate-900 text-sm block hover:text-blue-600 cursor-pointer" onClick={() => navigate(`/employees/${row.id}`)}>
              {row.name}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {row.employee_id} • {row.department}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Designation & Type',
      key: 'designation',
      render: (row) => (
        <div>
          <p className="text-xs font-bold text-slate-800">{row.designation}</p>
          <p className="text-[11px] font-semibold text-slate-500">{row.employee_type}</p>
        </div>
      )
    },
    {
      header: 'Basic Salary',
      key: 'basic_salary',
      render: (row) => <span className="font-extrabold text-slate-900 text-xs">₹{money(row.basic_salary)}</span>
    },
    {
      header: 'Bank Account',
      key: 'account_no_masked',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-800">{row.account_no_masked}</p>
          <p className="text-[10px] font-bold text-slate-400">{row.bank_name}</p>
        </div>
      )
    },
    {
      header: 'Status',
      key: 'status',
      render: (row) => {
        const badgeColors = {
          Active: 'bg-emerald-100 text-emerald-700',
          Inactive: 'bg-slate-100 text-slate-600',
          Resigned: 'bg-rose-100 text-rose-700',
          Retired: 'bg-amber-100 text-amber-700'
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
            onClick={() => navigate(`/employees/${row.id}`)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
            title="View Profile"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => handleOpenModal(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-all"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => setConfirmDialog({ isOpen: true, employeeId: row.id })}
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Employee Management</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Manage teaching & administrative staff, basic salary configurations, and bank details.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
        >
          <Plus size={16} /> Add Employee
        </button>
      </div>

      <DataTable
        columns={columns}
        data={employees}
        isLoading={loading}
        totalItems={pagination.total}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit, page: 1 }))}
        onSearchChange={(q) => setSearch(q)}
        searchPlaceholder="Search employee name, ID, department, designation..."
        filters={[
          {
            key: 'department',
            label: 'All Departments',
            options: [
              { label: 'Teaching', value: 'Teaching' },
              { label: 'Administration', value: 'Administration' },
              { label: 'Finance', value: 'Finance' },
              { label: 'Support', value: 'Support' }
            ]
          },
          {
            key: 'employeeType',
            label: 'All Staff Types',
            options: [
              { label: 'Teaching Staff', value: 'Teaching Staff' },
              { label: 'Non-Teaching Staff', value: 'Non-Teaching Staff' },
              { label: 'Administrative Staff', value: 'Administrative Staff' },
              { label: 'Contract Staff', value: 'Contract Staff' }
            ]
          }
        ]}
        activeFilters={filters}
        onFilterChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
      />

      {/* Add / Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6 space-y-4 my-8 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingEmployee ? 'Edit Employee Details' : 'Add New Employee'}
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
                  <label className="text-xs font-bold text-slate-700 block mb-1">Employee ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.employee_id}
                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Staff name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Department *</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Employee Type</label>
                  <select
                    value={formData.employee_type}
                    onChange={(e) => setFormData({ ...formData, employee_type: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  >
                    <option value="Teaching Staff">Teaching Staff</option>
                    <option value="Non-Teaching Staff">Non-Teaching Staff</option>
                    <option value="Administrative Staff">Administrative Staff</option>
                    <option value="Contract Staff">Contract Staff</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Basic Salary (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.basic_salary}
                    onChange={(e) => setFormData({ ...formData, basic_salary: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Resigned">Resigned</option>
                    <option value="Retired">Retired</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={formData.bank_name}
                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Account Number</label>
                  <input
                    type="text"
                    value={formData.account_no}
                    onChange={(e) => setFormData({ ...formData, account_no: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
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
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, employeeId: null })}
        onConfirm={handleDelete}
        title="Delete Employee Record"
        message="Are you sure you want to permanently delete this employee?"
        type="danger"
      />
    </div>
  );
}
