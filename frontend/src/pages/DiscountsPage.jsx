import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { Award, Plus, Trash2, ShieldCheck, CheckCircle, X, AlertCircle } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, discountId: null });

  const [formData, setFormData] = useState({
    name: 'Merit Scholarship 2026',
    discount_type: 'Percentage',
    value: 20,
    academic_year: '2025-2026',
    fee_category: 'Tuition Fee',
    reason: 'Top 5 rank holders in entrance exam',
    approval_status: 'Approved',
    approved_by: 'Principal / Admin'
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchDiscounts();
  }, []);

  const fetchDiscounts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/discounts');
      setDiscounts(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/discounts', formData);
      setIsModalOpen(false);
      fetchDiscounts();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create discount rule');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/discounts/${confirmDialog.discountId}`);
      setConfirmDialog({ isOpen: false, discountId: null });
      fetchDiscounts();
    } catch (err) {
      alert('Unable to delete discount rule');
    }
  };

  const columns = [
    {
      header: 'Discount Name & Category',
      key: 'name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
            <Award size={18} />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm block">{row.name}</span>
            <span className="text-[11px] font-semibold text-slate-500">
              {row.fee_category || 'All Categories'} • {row.academic_year || 'AY 2025-2026'}
            </span>
          </div>
        </div>
      )
    },
    {
      header: 'Discount Value',
      key: 'value',
      render: (row) => (
        <span className="font-black text-purple-700 text-xs">
          {row.discount_type === 'Percentage' ? `${row.value}% OFF` : `₹${money(row.value)} OFF`}
        </span>
      )
    },
    {
      header: 'Discount Type',
      key: 'discount_type',
      render: (row) => (
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-bold">
          {row.discount_type}
        </span>
      )
    },
    {
      header: 'Approval Status',
      key: 'approval_status',
      render: (row) => (
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold flex items-center gap-1.5 w-max">
          <CheckCircle size={12} /> {row.approval_status || 'Approved'}
        </span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <button
          onClick={() => setConfirmDialog({ isOpen: true, discountId: row.id })}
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
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Discounts & Scholarships</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Configure fee concessions (Merit, Staff child, Sibling discount) with approval workflows.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
        >
          <Plus size={16} /> Create Discount Rule
        </button>
      </div>

      <DataTable
        columns={columns}
        data={discounts}
        isLoading={loading}
        searchPlaceholder="Search discount rules..."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full p-6 space-y-4 my-8 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Create Discount / Scholarship Rule</h3>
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
                <label className="text-xs font-bold text-slate-700 block mb-1">Discount Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Discount Type *</label>
                  <select
                    value={formData.discount_type}
                    onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed Amount">Fixed Amount (₹)</option>
                    <option value="Sibling Discount">Sibling Discount</option>
                    <option value="Merit Scholarship">Merit Scholarship</option>
                    <option value="Staff Child Discount">Staff Child Discount</option>
                    <option value="Financial Assistance">Financial Assistance</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Value ({formData.discount_type === 'Percentage' ? '%' : '₹'}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Reason / Justification *</label>
                <textarea
                  rows={2}
                  required
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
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
                  Save Discount Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, discountId: null })}
        onConfirm={handleDelete}
        title="Delete Discount Rule"
        message="Are you sure you want to remove this discount rule?"
        type="danger"
      />
    </div>
  );
}
