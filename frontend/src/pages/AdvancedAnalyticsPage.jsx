import { useEffect, useState } from 'react';
import api from '../lib/api';
import { TrendingUp, DollarSign, Percent, AlertCircle, PieChart as PieIcon, BarChart3, Filter, Download, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function AdvancedAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [academicYear, setAcademicYear] = useState('');
  const [className, setClassName] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, [academicYear, className]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/advanced', {
        params: {
          academic_year: academicYear || undefined,
          class_name: className || undefined
        }
      });
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const summary = data?.summary || {};
  const classBreakdown = data?.classBreakdown || [];
  const paymentMethods = data?.paymentMethods || [];
  const ageBuckets = data?.ageBuckets || {};
  const monthlyTrends = data?.monthlyTrends || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-purple-600" /> Real-Time Advanced Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Comprehensive financial aggregates, collection rates, class comparisons, and expense metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="">All Academic Years</option>
            <option value="2026-2027">2026-2027</option>
            <option value="2025-2026">2025-2026</option>
          </select>

          <select
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="">All Classes</option>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map(c => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500">Aggregating database analytics...</div>
      ) : (
        <>
          {/* Summary Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs font-semibold text-slate-400 block mb-1">Total Fee Assigned</span>
              <span className="text-2xl font-black text-slate-900 dark:text-white">₹{summary.totalAssigned?.toLocaleString('en-IN')}</span>
              <span className="text-[11px] text-slate-400 block mt-2">Active student fee assignments</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 block mb-1">Total Fee Collected</span>
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">₹{summary.totalCollected?.toLocaleString('en-IN')}</span>
              <span className="text-[11px] text-emerald-600/80 block mt-2 font-medium">Collection Rate: {summary.collectionRate}%</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 block mb-1">Total Pending</span>
              <span className="text-2xl font-black text-rose-600 dark:text-rose-400">₹{summary.totalPending?.toLocaleString('en-IN')}</span>
              <span className="text-[11px] text-rose-500 block mt-2">Overdue: ₹{summary.totalOverdue?.toLocaleString('en-IN')} ({summary.overdueCount} accounts)</span>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 block mb-1">Net Financial Position</span>
              <span className={`text-2xl font-black ${summary.netFinancialPosition >= 0 ? 'text-purple-700 dark:text-purple-300' : 'text-rose-600'}`}>
                ₹{summary.netFinancialPosition?.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-slate-400 block mt-2">Collections minus Salaries & Refunds</span>
            </div>
          </div>

          {/* Online vs Offline & Overdue Buckets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Online vs Offline */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <PieIcon className="w-5 h-5 text-purple-600" /> Collection Channels
              </h3>

              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Digital / Online Gateway</span>
                    <span className="text-purple-600 dark:text-purple-400">₹{summary.onlineCollected?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600 rounded-full transition-all"
                      style={{ width: `${summary.totalCollected > 0 ? (summary.onlineCollected / summary.totalCollected) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>Offline (Cash / Cheque / Bank)</span>
                    <span className="text-slate-600 dark:text-slate-300">₹{summary.offlineCollected?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${summary.totalCollected > 0 ? (summary.offlineCollected / summary.totalCollected) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Overdue Age Buckets */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" /> Overdue Age Buckets
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400 block">1 – 7 Days</span>
                  <span className="font-bold text-slate-900 dark:text-white text-base">₹{Number(ageBuckets.bucket_1_7 || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-amber-50 dark:bg-amber-950/30 p-3.5 rounded-2xl border border-amber-100 dark:border-amber-900/40">
                  <span className="text-amber-600 dark:text-amber-400 block font-medium">8 – 30 Days</span>
                  <span className="font-bold text-amber-700 dark:text-amber-300 text-base">₹{Number(ageBuckets.bucket_8_30 || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-orange-50 dark:bg-orange-950/30 p-3.5 rounded-2xl border border-orange-100 dark:border-orange-900/40">
                  <span className="text-orange-600 dark:text-orange-400 block font-medium">31 – 60 Days</span>
                  <span className="font-bold text-orange-700 dark:text-orange-300 text-base">₹{Number(ageBuckets.bucket_31_60 || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-rose-50 dark:bg-rose-950/30 p-3.5 rounded-2xl border border-rose-100 dark:border-rose-900/40">
                  <span className="text-rose-600 dark:text-rose-400 block font-medium">&gt; 60 Days</span>
                  <span className="font-bold text-rose-700 dark:text-rose-300 text-base">₹{Number(ageBuckets.bucket_over_60 || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Class Breakdown Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Class-wise Performance & Collection Rates</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Students</th>
                    <th className="px-4 py-3">Total Assigned</th>
                    <th className="px-4 py-3">Collected</th>
                    <th className="px-4 py-3">Pending</th>
                    <th className="px-4 py-3">Paid / Unpaid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {classBreakdown.map((c) => (
                    <tr key={c.class} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">Class {c.class}</td>
                      <td className="px-4 py-3">{c.total_students}</td>
                      <td className="px-4 py-3">₹{Number(c.assigned || 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(c.collected || 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 font-bold text-rose-600">₹{Number(c.pending || 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className="text-emerald-600 font-bold">{c.fully_paid_count} Paid</span> / <span className="text-rose-600 font-bold">{c.unpaid_count} Unpaid</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
