import { useEffect, useState } from 'react';
import api from '../../lib/api';
import OnlinePaymentModal from '../../components/OnlinePaymentModal';
import { Users, CreditCard, Receipt, AlertCircle, ArrowUpRight, CheckCircle2, FileText, ExternalLink } from 'lucide-react';

export default function ParentDashboard() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/parent/children');
      setChildren(res.data);
    } catch (err) {
      console.error('Failed to fetch parent dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalAssigned = children.reduce((acc, c) => acc + (c.total_assigned || 0), 0);
  const totalPaid = children.reduce((acc, c) => acc + (c.total_paid || 0), 0);
  const totalPending = children.reduce((acc, c) => acc + (c.total_pending || 0), 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="px-3 py-1 bg-purple-700/60 rounded-full text-xs font-semibold uppercase tracking-wider text-purple-200">
            Parent Overview
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">Child Financial Dashboard</h1>
          <p className="text-sm text-purple-200 mt-1">Track fee status, download official receipts, and make secure online payments.</p>
        </div>
        {children.length > 0 && totalPending > 0 && (
          <button
            onClick={() => {
              setSelectedChild(children[0]);
              setPaymentModalOpen(true);
            }}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 font-bold text-white rounded-2xl shadow-lg shadow-emerald-500/30 transition flex items-center gap-2 shrink-0"
          >
            <CreditCard className="w-5 h-5" />
            Pay Fees Now
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-400 block mb-1">Total Fee Assigned</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">₹{totalAssigned.toLocaleString('en-IN')}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 block mb-1">Total Paid</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">₹{totalPaid.toLocaleString('en-IN')}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 block mb-1">Pending Amount</span>
          <span className="text-2xl font-black text-rose-600 dark:text-rose-400">₹{totalPending.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Children List */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-600" /> My Linked Children
        </h2>

        {loading ? (
          <div className="py-12 text-center text-slate-500">Loading linked children data...</div>
        ) : children.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
            No linked student accounts found. Please contact the school administrator.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {children.map((child) => (
              <div key={child.student_id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{child.name}</h3>
                    <p className="text-xs text-slate-500 font-mono">Admission No: {child.admission_no}</p>
                    <span className="inline-block mt-2 px-2.5 py-0.5 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-lg">
                      Class {child.class} - Sec {child.section || 'A'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Pending Fee</span>
                    <span className={`font-extrabold text-lg ${child.total_pending > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      ₹{(child.total_pending || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedChild(child);
                      setPaymentModalOpen(true);
                    }}
                    className="flex-1 py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4" /> Pay Online
                  </button>
                  <a
                    href={`/parent/pay-fees?student_id=${child.student_id}`}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                  >
                    View Details
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <OnlinePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        student={selectedChild}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
}
