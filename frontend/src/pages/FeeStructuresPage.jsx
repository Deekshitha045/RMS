import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { Layers, Plus, Trash2, Calendar, CheckCircle2, ChevronRight, X, AlertCircle } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

const feeCategoryOptions = [
  'Tuition Fee',
  'Admission Fee',
  'Examination Fee',
  'Laboratory Fee',
  'Library Fee',
  'Transport Fee',
  'Sports Fee',
  'Computer Fee',
  'Hostel Fee',
  'Development Fee',
  'Uniform Fee',
  'Miscellaneous Fee'
];

export default function FeeStructuresPage() {
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, structureId: null });

  const [formData, setFormData] = useState({
    academic_year: '2025-2026',
    class_name: 'Class 10',
    student_category: 'General',
    frequency: 'Monthly',
    due_date: '2025-07-10',
    items: [
      { category_name: 'Tuition Fee', amount: 2500 },
      { category_name: 'Computer Fee', amount: 500 }
    ]
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchStructures();
  }, []);

  const fetchStructures = async () => {
    setLoading(true);
    try {
      const res = await api.get('/fee-structures');
      setStructures(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { category_name: 'Miscellaneous Fee', amount: 0 }]
    }));
  };

  const handleRemoveItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, idx) => idx !== index)
    }));
  };

  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/fee-structures', formData);
      setIsModalOpen(false);
      fetchStructures();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create fee structure');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/fee-structures/${confirmDialog.structureId}`);
      setConfirmDialog({ isOpen: false, structureId: null });
      fetchStructures();
    } catch (err) {
      alert('Unable to delete fee structure');
    }
  };

  const columns = [
    {
      header: 'Class & Session',
      key: 'class_name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
            <Layers size={18} />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm block">{row.class_name}</span>
            <span className="text-[11px] font-semibold text-slate-500">{row.academic_year} • {row.frequency}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Categories Included',
      key: 'items',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5 max-w-xs">
          {row.items?.slice(0, 3).map((item, idx) => (
            <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
              {item.category_name}: ₹{money(item.amount)}
            </span>
          ))}
          {row.items?.length > 3 && (
            <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-600 text-[10px] font-bold">
              +{row.items.length - 3} more
            </span>
          )}
        </div>
      )
    },
    {
      header: 'Total Amount',
      key: 'total_amount',
      render: (row) => <span className="font-black text-purple-600 text-sm">₹{money(row.total_amount)}</span>
    },
    {
      header: 'Due Date',
      key: 'due_date',
      render: (row) => <span className="text-xs font-semibold text-slate-600">{row.due_date || 'N/A'}</span>
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <button
          onClick={() => setConfirmDialog({ isOpen: true, structureId: row.id })}
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Fee Structure Configuration</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Configure fee breakdown (tuition, computer, lab, sports, maintenance) per class & academic year.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
        >
          <Plus size={16} /> Create Fee Structure
        </button>
      </div>

      <DataTable
        columns={columns}
        data={structures}
        isLoading={loading}
        searchPlaceholder="Search fee structures by class, year..."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full p-6 space-y-4 my-8 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Create New Fee Structure</h3>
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Academic Year *</label>
                  <input
                    type="text"
                    required
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Class *</label>
                  <input
                    type="text"
                    required
                    value={formData.class_name}
                    onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Frequency</label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  >
                    <option value="One-time">One-time</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Half-yearly">Half-yearly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>
              </div>

              {/* Fee Items List */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Fee Categories & Breakdown</h4>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Category Row
                  </button>
                </div>

                {formData.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70">
                    <select
                      value={item.category_name}
                      onChange={(e) => handleItemChange(idx, 'category_name', e.target.value)}
                      className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
                    >
                      {feeCategoryOptions.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    <div className="relative w-36">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        min="0"
                        required
                        value={item.amount}
                        onChange={(e) => handleItemChange(idx, 'amount', e.target.value)}
                        className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-900 focus:outline-none"
                      />
                    </div>

                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}

                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-xl font-bold text-xs text-purple-900">
                  <span>Total Calculated Fee:</span>
                  <span className="text-base font-black">₹{money(calculateTotal())}</span>
                </div>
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
                  Save Fee Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, structureId: null })}
        onConfirm={handleDelete}
        title="Delete Fee Structure"
        message="Are you sure you want to remove this fee structure configuration?"
        type="danger"
      />
    </div>
  );
}
