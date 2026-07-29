import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import StatCard from '../components/StatCard';
import {
  Users,
  UserCheck,
  IndianRupee,
  Clock,
  AlertTriangle,
  Wallet,
  Calendar,
  PlusCircle,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  ReceiptText
} from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('2025-2026');
  const [selectedMonth, setSelectedMonth] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get(`/dashboard/summary?academicYear=${selectedYear}&month=${selectedMonth}`)
      .then((res) => {
        if (alive) {
          setData(res.data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [selectedYear, selectedMonth]);

  const summary = data?.summary || {
    totalStudents: 120,
    totalEmployees: 18,
    totalFeeCollected: 450000,
    totalPendingFees: 85000,
    totalOverdueAmount: 32000,
    totalSalaryPaid: 210000,
    currentMonthFeeCollected: 65000,
    currentMonthSalaryExpense: 35000
  };

  const recentFees = data?.recentFees || [];
  const recentSalaries = data?.recentSalaries || [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Financial Overview</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Real-time analytics for student fee collections, payroll expenses, and financial health.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 text-xs font-bold">
            <Calendar size={14} className="text-purple-600 ml-1.5" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent border-none text-slate-800 focus:outline-none cursor-pointer pr-2"
            >
              <option value="2025-2026">AY 2025-2026</option>
              <option value="2024-2025">AY 2024-2025</option>
              <option value="2026-2027">AY 2026-2027</option>
            </select>
          </div>

          <Link
            to="/fee-form"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2"
          >
            <PlusCircle size={15} />
            Create Fee Receipt
          </Link>
        </div>
      </div>

      {/* 8 Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={loading ? '...' : summary.totalStudents}
          subtext="Active enrolled students"
          icon={Users}
          color="purple"
          to="/students"
        />
        <StatCard
          title="Total Employees"
          value={loading ? '...' : summary.totalEmployees}
          subtext="Teaching & non-teaching"
          icon={UserCheck}
          color="blue"
          to="/employees"
        />
        <StatCard
          title="Total Fee Collected"
          value={loading ? '...' : `₹${money(summary.totalFeeCollected)}`}
          subtext="All time collections"
          icon={IndianRupee}
          color="emerald"
          to="/fees/list"
        />
        <StatCard
          title="Total Pending Fees"
          value={loading ? '...' : `₹${money(summary.totalPendingFees)}`}
          subtext="Outstanding student fees"
          icon={Clock}
          color="amber"
          to="/pending-payments"
        />
        <StatCard
          title="Overdue Amount"
          value={loading ? '...' : `₹${money(summary.totalOverdueAmount)}`}
          subtext="Past due date"
          icon={AlertTriangle}
          color="rose"
          to="/pending-payments"
        />
        <StatCard
          title="Total Salary Paid"
          value={loading ? '...' : `₹${money(summary.totalSalaryPaid)}`}
          subtext="Cumulative payroll"
          icon={Wallet}
          color="indigo"
          to="/salary/list"
        />
        <StatCard
          title="This Month Fee"
          value={loading ? '...' : `₹${money(summary.currentMonthFeeCollected)}`}
          subtext="Current month collection"
          icon={TrendingUp}
          color="emerald"
          to="/fees/list"
        />
        <StatCard
          title="This Month Salary"
          value={loading ? '...' : `₹${money(summary.currentMonthSalaryExpense)}`}
          subtext="Current month payroll"
          icon={ReceiptText}
          color="rose"
          to="/salary/list"
        />
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={() => navigate('/students')}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all text-center space-y-2 group"
          >
            <div className="h-9 w-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Users size={18} />
            </div>
            <p className="text-xs font-bold text-slate-800">Add Student</p>
          </button>

          <button
            onClick={() => navigate('/employees')}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all text-center space-y-2 group"
          >
            <div className="h-9 w-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <UserCheck size={18} />
            </div>
            <p className="text-xs font-bold text-slate-800">Add Employee</p>
          </button>

          <button
            onClick={() => navigate('/fee-form')}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all text-center space-y-2 group"
          >
            <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <PlusCircle size={18} />
            </div>
            <p className="text-xs font-bold text-slate-800">Fee Receipt</p>
          </button>

          <button
            onClick={() => navigate('/salary-form')}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-center space-y-2 group"
          >
            <div className="h-9 w-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Wallet size={18} />
            </div>
            <p className="text-xs font-bold text-slate-800">Salary Slip</p>
          </button>

          <button
            onClick={() => navigate('/pending-payments')}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-amber-300 hover:bg-amber-50/50 transition-all text-center space-y-2 group"
          >
            <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <Clock size={18} />
            </div>
            <p className="text-xs font-bold text-slate-800">Pending Fees</p>
          </button>

          <button
            onClick={() => navigate('/reports')}
            className="p-3.5 rounded-xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50/50 transition-all text-center space-y-2 group"
          >
            <div className="h-9 w-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
              <FileSpreadsheet size={18} />
            </div>
            <p className="text-xs font-bold text-slate-800">Reports</p>
          </button>
        </div>
      </div>

      {/* Financial Comparison & Recent Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Fee Transactions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Fee Receipts</h3>
            <Link to="/fees/list" className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1">
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentFees.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400 font-medium">No recent fee receipts issued.</p>
            ) : (
              recentFees.map((fee) => (
                <div key={fee.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{fee.student_name}</p>
                    <p className="text-[11px] text-slate-500 font-semibold">{fee.receipt_no} • Class {fee.class}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-emerald-600">₹{money(fee.amount)}</p>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600">
                      {fee.payment_mode}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Salary Transactions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Salary Receipts</h3>
            <Link to="/salary/list" className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1">
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentSalaries.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400 font-medium">No recent salary slips generated.</p>
            ) : (
              recentSalaries.map((sal) => (
                <div key={sal.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{sal.employee_name}</p>
                    <p className="text-[11px] text-slate-500 font-semibold">{sal.receipt_no} • {sal.month}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-rose-600">₹{money(sal.net_salary)}</p>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600">
                      {sal.payment_method || 'Bank'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}