import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DataTable from '../components/DataTable';
import { RefreshCw, Plus, ShieldAlert, CheckCircle, X, AlertCircle } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function RefundsPage() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    receipt_no: '',
    student_name: '',
    original_amount: '',
    refund_type: 'Full Refund',
    refund_amount: '',
    refund_date: new Date().toISOString().slice(0, 10),
    refund_method: 'Bank Transfer',
    transaction_ref: '',
    reason: 'Duplicate payment made by parent',
    approved_by: 'Super Admin'
  });

  const [error, setError] = useState('');

  useEffect(() => {
    fetchRefunds();
  }, []);

  const fetchRefunds = async () => {
    setLoading(true);
    try {
      const res = await api.get('/refunds');
      setRefunds(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (Number(formData.refund_amount) > Number(formData.original_amount)) {
      setError('Refund amount cannot exceed the original receipt amount.');
      return;
    }

    try {
      await api.post('/refunds', formData);
      setIsModalOpen(false);
      fetchRefunds();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process refund');
    }
  };

  const columns = [
    {
      header: 'Refund Reference',
      key: 'refund_no',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 font-bold text-xs">
            <RefreshCw size={18} />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm block">{row.refund_no}</span>
            <span className="text-[11px] font-semibold text-slate-500">Ref Receipt: {row.receipt_no}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Student Name',
      key: 'student_name',
      render: (row) => <span className="font-bold text-slate-800 text-xs">{row.student_name}</span>
    },
    {
      header: 'Refunded Amount',
      key: 'refund_amount',
      render: (row) => <span className="font-black text-rose-600 text-sm">₹{money(row.refund_amount)}</span>
    },
    {
      header: 'Refund Type & Method',
      key: 'refund_type',
      render: (row) => (
        <div>
          <p className="text-xs font-bold text-slate-800">{row.refund_type}</p>
          <p className="text-[11px] font-semibold text-slate-500">{row.refund_method}</p>
        </div>
      )
    },
    {
      header: 'Reason & Approved By',
      key: 'reason',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-slate-700 truncate max-w-xs">{row.reason}</p>
          <p className="text-[10px] font-bold text-purple-600">By: {row.approved_by || 'Admin'}</p>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Refund Management</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Process full or partial fee refunds against completed receipts with mandatory approval tracking.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
        >
          <Plus size={16} /> Process Fee Refund
        </button>
      </div>

      <DataTable
        columns={columns}
        data={refunds}
        isLoading={loading}
        searchPlaceholder="Search refund records..."
      />

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full p-6 space-y-4 my-8 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Process Refund Request</h3>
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Receipt Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FEE-2026-0001"
                    value={formData.receipt_no}
                    onChange={(e) => setFormData({ ...formData, receipt_no: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.student_name}
                    onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Original Paid Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.original_amount}
                    onChange={(e) => setFormData({ ...formData, original_amount: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Refund Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.refund_amount}
                    onChange={(e) => setFormData({ ...formData, refund_amount: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Reason for Refund *</label>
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
                  Confirm & Refund
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
