import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { Calendar, Plus, CheckCircle, Edit, Trash2, Shield, X, AlertCircle } from 'lucide-react';

export default function AcademicYearsPage() {
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingYear, setEditingYear] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, yearId: null, action: null });

  const [formData, setFormData] = useState({
    name: '',
    start_date: '',
    end_date: '',
    is_active: false,
    notes: ''
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchYears();
  }, []);

  const fetchYears = async () => {
    setLoading(true);
    try {
      const res = await api.get('/academic-years');
      setYears(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (year = null) => {
    setError('');
    if (year) {
      setEditingYear(year);
      setFormData({
        name: year.name,
        start_date: year.start_date ? String(year.start_date).slice(0, 10) : '',
        end_date: year.end_date ? String(year.end_date).slice(0, 10) : '',
        is_active: Boolean(year.is_active),
        notes: year.notes || ''
      });
    } else {
      setEditingYear(null);
      const currentYr = new Date().getFullYear();
      setFormData({
        name: `${currentYr}-${currentYr + 1}`,
        start_date: `${currentYr}-06-01`,
        end_date: `${currentYr + 1}-04-30`,
        is_active: false,
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingYear) {
        await api.put(`/academic-years/${editingYear.id}`, formData);
      } else {
        await api.post('/academic-years', formData);
      }
      setIsModalOpen(false);
      fetchYears();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleActivate = async (id) => {
    try {
      await api.post(`/academic-years/${id}/activate`);
      fetchYears();
    } catch (err) {
      alert('Unable to activate academic year');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/academic-years/${confirmDialog.yearId}`);
      setConfirmDialog({ isOpen: false, yearId: null, action: null });
      fetchYears();
    } catch (err) {
      alert('Unable to delete academic year');
    }
  };

  const columns = [
    {
      header: 'Academic Year',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
            <Calendar size={16} />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-sm block">{row.name}</span>
            <span className="text-[11px] font-semibold text-slate-500">
              {row.start_date} to {row.end_date}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      key: 'status',
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 w-max ${
            row.is_active
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {row.is_active && <CheckCircle size={12} />}
          {row.is_active ? 'Active Year' : row.status || 'Upcoming'}
        </span>
      )
    },
    {
      header: 'Notes',
      key: 'notes',
      render: (row) => <span className="text-xs font-medium text-slate-600">{row.notes || 'N/A'}</span>
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          {!row.is_active && (
            <button
              onClick={() => handleActivate(row.id)}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 text-xs font-bold transition-all"
            >
              Set Active
            </button>
          )}
          <button
            onClick={() => handleOpenModal(row)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-all"
            title="Edit"
          >
            <Edit size={16} />
          </button>
          {!row.is_active && (
            <button
              onClick={() => setConfirmDialog({ isOpen: true, yearId: row.id, action: 'delete' })}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Academic Year Management</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Configure school sessions, activate current academic year, and organize financial records.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
        >
          <Plus size={16} /> Add Academic Year
        </button>
      </div>

      <DataTable
        columns={columns}
        data={years}
        isLoading={loading}
        searchPlaceholder="Search academic year..."
      />

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingYear ? 'Edit Academic Year' : 'Add New Academic Year'}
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
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Academic Year Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2026-2027"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="is_active_check"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="h-4 w-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500"
                />
                <label htmlFor="is_active_check" className="text-xs font-bold text-slate-800 cursor-pointer">
                  Set as Currently Active Academic Year
                </label>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Notes / Description</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Optional remarks..."
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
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
                  Save Academic Year
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, yearId: null, action: null })}
        onConfirm={handleDelete}
        title="Delete Academic Year"
        message="Are you sure you want to remove this academic year record?"
        type="danger"
      />
    </div>
  );
}
