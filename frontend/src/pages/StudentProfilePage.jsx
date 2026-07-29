import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, CreditCard, Receipt, Award, RefreshCw, PlusCircle, AlertTriangle } from 'lucide-react';

function money(value) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

export default function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentProfile();
  }, [id]);

  const fetchStudentProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/students/${id}`);
      setStudent(res.data.data);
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
        <p>Loading student profile...</p>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-4">
        <p className="text-base font-bold text-slate-800">Student Profile Not Found</p>
        <button
          onClick={() => navigate('/students')}
          className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-xl"
        >
          Back to Students List
        </button>
      </div>
    );
  }

  const fin = student.financial || {
    receipts: [],
    discounts: [],
    waivers: [],
    refunds: [],
    totalPaid: 0,
    totalDiscounts: 0,
    totalFines: 0,
    totalRefunds: 0
  };

  const estimatedTotalFee = 45000;
  const pendingAmount = Math.max(estimatedTotalFee - fin.totalPaid - fin.totalDiscounts, 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/students')}
          className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-purple-600 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Students
        </button>

        <Link
          to={`/fee-form?studentId=${student.student_id}&name=${encodeURIComponent(student.name)}&class=${encodeURIComponent(student.class)}`}
          className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
        >
          <PlusCircle size={15} /> Collect Fee Payment
        </Link>
      </div>

      {/* Main Profile Header Card */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="h-16 w-16 rounded-2xl bg-purple-600 text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            {student.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{student.name}</h1>
              <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-extrabold">
                {student.status || 'Active'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              ID: {student.student_id} • Adm No: {student.admission_no} • {student.class} ({student.section || 'A'})
            </p>
          </div>
        </div>

        {/* Financial Summary Badges */}
        <div className="grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60 w-full md:w-auto text-center">
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Paid</span>
            <span className="text-base font-extrabold text-emerald-600">₹{money(fin.totalPaid)}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Discounts</span>
            <span className="text-base font-extrabold text-purple-600">₹{money(fin.totalDiscounts)}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Pending</span>
            <span className="text-base font-extrabold text-rose-600">₹{money(pendingAmount)}</span>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal & Academic Details */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
            Student & Guardian Information
          </h2>

          <div className="space-y-3 text-xs font-medium text-slate-700">
            <div className="flex items-center gap-3">
              <User size={16} className="text-purple-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Gender & DOB</span>
                <span>{student.gender || 'N/A'} • {student.dob || 'Not specified'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <User size={16} className="text-purple-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Parent / Guardian</span>
                <span>{student.parent_name}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={16} className="text-purple-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Parent Contact</span>
                <span>{student.parent_phone}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Mail size={16} className="text-purple-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Parent Email</span>
                <span>{student.parent_email || 'N/A'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin size={16} className="text-purple-600 shrink-0" />
              <div>
                <span className="text-slate-400 block text-[10px] font-bold">Residential Address</span>
                <span>{student.address || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment History & Receipts */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Fee Receipt History</h2>
            <span className="text-xs font-bold text-slate-500">{fin.receipts.length} Receipts</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {fin.receipts.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400 font-medium">No payment receipts generated yet.</p>
            ) : (
              fin.receipts.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{r.receipt_no}</span>
                    <span className="text-[11px] font-semibold text-slate-500">{r.date} • Mode: {r.payment_mode}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-emerald-600 text-sm block">₹{money(r.amount)}</span>
                    <span className={`text-[10px] font-bold ${r.status === 'Cancelled' ? 'text-rose-600' : 'text-slate-500'}`}>
                      {r.status || 'Paid'}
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
