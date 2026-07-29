import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { ArrowLeft, UserCheck, Phone, Mail, MapPin, Briefcase, Building, CreditCard, Receipt, PlusCircle, ShieldCheck } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployeeProfile();
  }, [id]);

  const fetchEmployeeProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/employees/${id}`);
      setEmployee(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 font-semibold animate-pulse space-y-3">
        <div className="h-16 w-16 rounded-full bg-slate-200 mx-auto" />
        <p>Loading employee profile...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-4">
        <p className="text-base font-bold text-slate-800">Employee Profile Not Found</p>
        <button
          onClick={() => navigate('/employees')}
          className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-xl"
        >
          Back to Employees List
        </button>
      </div>
    );
  }

  const history = employee.history || { receipts: [], salaryConfig: null };
  const receipts = history.receipts || [];
  const cfg = history.salaryConfig || {
    basic_salary: employee.basic_salary,
    hra: employee.basic_salary * 0.2,
    da: employee.basic_salary * 0.1,
    ta: 1000,
    pf: employee.basic_salary * 0.12,
    tax: 0
  };

  const totalAllowances = Number(cfg.hra || 0) + Number(cfg.da || 0) + Number(cfg.ta || 0);
  const totalDeductions = Number(cfg.pf || 0) + Number(cfg.tax || 0);
  const netSalary = Number(employee.basic_salary || 0) + totalAllowances - totalDeductions;

  const maskedAccount = employee.account_no ? `•••• •••• ${String(employee.account_no).slice(-4)}` : 'N/A';

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/employees')}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-purple-600 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Employees
        </button>

        <Link
          to={`/salary-form?employeeId=${employee.employee_id}&name=${encodeURIComponent(employee.name)}`}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
        >
          <PlusCircle size={15} /> Generate Salary Receipt
        </Link>
      </div>

      {/* Profile Header */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="h-16 w-16 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            {employee.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{employee.name}</h1>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                {employee.status || 'Active'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              ID: {employee.employee_id} • {employee.designation} • {employee.department}
            </p>
          </div>
        </div>

        {/* Salary Config Summary */}
        <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60 w-full md:w-auto text-center">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Basic Salary</span>
            <span className="text-base font-extrabold text-slate-900">₹{money(employee.basic_salary)}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Allowances</span>
            <span className="text-base font-extrabold text-emerald-600">₹{money(totalAllowances)}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Net Salary</span>
            <span className="text-base font-extrabold text-purple-600">₹{money(netSalary)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employment & Bank Info */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
            Employment & Bank Details
          </h2>

          <div className="space-y-3 text-xs font-medium text-slate-700">
            <div className="flex items-center gap-3">
              <Briefcase size={16} className="text-blue-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Staff Type</span>
                <span>{employee.employee_type}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={16} className="text-blue-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Phone Number</span>
                <span>{employee.phone}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CreditCard size={16} className="text-blue-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Bank Account (Masked)</span>
                <span>{maskedAccount} ({employee.bank_name})</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck size={16} className="text-blue-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">IFSC / PAN</span>
                <span>{employee.ifsc_code || 'N/A'} • PAN: {employee.pan_no || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Salary History */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Salary History & Payslips</h2>
            <span className="text-xs font-bold text-slate-500">{receipts.length} Slips Generated</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {receipts.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400 font-medium">No salary receipts issued yet.</p>
            ) : (
              receipts.map((sal) => (
                <div key={sal.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{sal.receipt_no}</span>
                    <span className="text-[11px] font-semibold text-slate-500">{sal.month} • Mode: {sal.payment_method}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-rose-600 text-sm block">₹{money(sal.net_salary)}</span>
                    <span className="text-[10px] font-bold text-emerald-600">Paid</span>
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
