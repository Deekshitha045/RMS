import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import { UserCog, User, Plus, ShieldCheck, Key, Lock, X, AlertCircle } from 'lucide-react';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'Accountant',
    status: 'Active'
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data || []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.username || !formData.email || !formData.password) {
      setError('Username, email, and password are required');
      return;
    }

    try {
      await api.post('/auth/users', formData);
      setIsModalOpen(false);
      setFormData({ username: '', email: '', password: '', role: 'Accountant', status: 'Active' });
      setMessage({ type: 'success', text: 'System user account created successfully.' });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create system user');
    }
  };

  const handleResetPassword = async (row) => {
    try {
      const res = await api.post(`/auth/users/${row.id}/reset-password`);
      setMessage({ type: 'success', text: res.data.message || `Password reset for user ${row.username}` });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to reset password.' });
    } finally {
      setTimeout(() => setMessage({ type: '', text: '' }), 6000);
    }
  };

  const columns = [
    {
      header: 'User Account',
      key: 'username',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
            <User size={18} />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm block">{row.username}</span>
            <span className="text-[11px] font-semibold text-slate-500">{row.email}</span>
          </div>
        </div>
      )
    },
    {
      header: 'System Role',
      key: 'role',
      render: (row) => {
        const roleColors = {
          'Super Admin': 'bg-purple-100 text-purple-800 border-purple-200',
          Admin: 'bg-blue-100 text-blue-800 border-blue-200',
          Accountant: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          'Auditor or Viewer': 'bg-amber-100 text-amber-800 border-amber-200'
        };
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${roleColors[row.role] || 'bg-slate-100 text-slate-700'}`}>
            {row.role}
          </span>
        );
      }
    },
    {
      header: 'Status',
      key: 'status',
      render: (row) => (
        <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
          {row.status || 'Active'}
        </span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleResetPassword(row)}
            className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 transition"
          >
            Reset Password
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {message.text && (
        <div className={`p-4 rounded-2xl flex items-center justify-between text-xs font-bold ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage({ type: '', text: '' })}>✕</button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">User Management & Roles</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Assign system roles (Super Admin, Admin, Accountant, Auditor) and enforce granular permissions.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
        >
          <Plus size={16} /> Add System User
        </button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        isLoading={loading}
        searchPlaceholder="Search system users..."
      />

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add New System User</h3>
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
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Username *</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Password *</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Role *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Admin">Admin</option>
                  <option value="Accountant">Accountant</option>
                  <option value="Auditor or Viewer">Auditor or Viewer</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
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
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
