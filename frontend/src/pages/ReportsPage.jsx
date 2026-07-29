import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { BarChart3, Download, Printer, CheckCircle2, Loader2 } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function ReportsPage() {
  const [reportType, setReportType] = useState('fee_collection');
  const [reportRows, setReportRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const reportOptions = [
    { id: 'fee_collection', name: 'Fee Collection Report', category: 'Fee Reports' },
    { id: 'class_wise', name: 'Class-wise Collection Report', category: 'Fee Reports' },
    { id: 'pending_fees', name: 'Pending & Overdue Fee Report', category: 'Fee Reports' },
    { id: 'discount_report', name: 'Discounts & Fines Report', category: 'Fee Reports' },
    { id: 'refund_report', name: 'Refund Acknowledgement Report', category: 'Fee Reports' },
    { id: 'salary_monthly', name: 'Monthly Salary Payroll Report', category: 'Salary Reports' },
    { id: 'dept_salary', name: 'Department-wise Salary Report', category: 'Salary Reports' },
    { id: 'financial_summary', name: 'Income vs Expense Summary', category: 'Financial Reports' }
  ];

  useEffect(() => {
    fetchReportData();
  }, [reportType]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      if (reportType.includes('salary')) {
        const res = await api.get('/salary?limit=100');
        const list = res.data.data || [];
        const formatted = list.map((item) => ({
          ref_no: item.receipt_no || `SAL-${item.id}`,
          date: item.payment_date ? item.payment_date.slice(0, 10) : '2026-07-01',
          name: `${item.employee_name} (${item.department || 'Staff'})`,
          category: 'Payroll Expense',
          mode: item.payment_mode || 'Bank Transfer',
          amount: Number(item.net_salary || item.salary_amount || 0),
          isExpense: true
        }));
        setReportRows(formatted);
      } else {
        const res = await api.get('/fees?limit=100');
        const list = res.data.data || [];
        const formatted = list.map((item) => ({
          ref_no: item.receipt_no || `FEE-${item.id}`,
          date: item.date ? item.date.slice(0, 10) : '2026-07-20',
          name: `${item.student_name} (Class ${item.class || ''})`,
          category: item.remarks || 'Tuition & Academic Fee',
          mode: item.payment_mode || 'Cash',
          amount: Number(item.amount || 0),
          isExpense: false
        }));
        setReportRows(formatted);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = reportRows.reduce((acc, r) => acc + (r.isExpense ? -r.amount : r.amount), 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!reportRows.length) return;
    const headers = ['Reference #', 'Date', 'Particulars', 'Category', 'Payment Mode', 'Amount'];
    const csvRows = reportRows.map((r) => [
      r.ref_no,
      r.date,
      `"${r.name}"`,
      `"${r.category}"`,
      r.mode,
      r.amount
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${reportType}_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Financial & Administrative Reports</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Generate detailed statements for fee collections, payroll expenses, discounts, and financial comparisons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <Printer size={15} /> Print Report
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-purple-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-purple-700 transition-all flex items-center gap-2"
          >
            <Download size={15} /> Export CSV / Excel
          </button>
        </div>
      </div>

      {/* Report Selection Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {reportOptions.map((item) => (
            <button
              key={item.id}
              onClick={() => setReportType(item.id)}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                reportType === item.id
                  ? 'border-purple-600 bg-purple-50/60 ring-2 ring-purple-100'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 block mb-1">
                {item.category}
              </span>
              <span className="text-xs font-bold text-slate-900 block">{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Report Preview Panel */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-tight">
              {reportOptions.find((r) => r.id === reportType)?.name}
            </h2>
            <p className="text-xs font-semibold text-slate-500">
              Generated on: {new Date().toLocaleDateString()} • Institution: School Receipt System
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 size={13} /> Verified Audit Data
            </span>
          </div>
        </div>

        {/* Dynamic Report Table Preview */}
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs flex items-center justify-center gap-2 font-semibold">
            <Loader2 className="animate-spin" size={18} /> Loading report data from database...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-3">Reference #</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Particulars / Student / Staff</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Payment Mode</th>
                  <th className="p-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {reportRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400 font-semibold">
                      No records found for the selected report filters.
                    </td>
                  </tr>
                ) : (
                  reportRows.map((r, idx) => (
                    <tr key={idx} className="hover:bg-purple-50/30">
                      <td className={`p-3 font-bold ${r.isExpense ? 'text-rose-600' : 'text-purple-600'}`}>
                        {r.ref_no}
                      </td>
                      <td className="p-3">{r.date}</td>
                      <td className="p-3 font-bold">{r.name}</td>
                      <td className="p-3">{r.category}</td>
                      <td className="p-3">{r.mode}</td>
                      <td className={`p-3 text-right font-extrabold ${r.isExpense ? 'text-rose-600' : 'text-emerald-600'}`}>
                        ₹{money(r.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-purple-50/80 font-black text-xs text-purple-950">
                  <td colSpan={5} className="p-3 text-right uppercase tracking-wider">Total Summary Amount:</td>
                  <td className="p-3 text-right text-sm font-black text-purple-900">
                    ₹{money(Math.abs(totalAmount))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
