import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../lib/api';
import OnlinePaymentModal from '../../components/OnlinePaymentModal';
import { CreditCard, Calendar, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export default function ParentFeePage() {
  const [searchParams] = useSearchParams();
  const queryStudentId = searchParams.get('student_id');

  const [children, setChildren] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(queryStudentId || '');
  const [feeDetails, setFeeDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState(null);

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      fetchFeeDetails(selectedStudentId);
    }
  }, [selectedStudentId]);

  const fetchChildren = async () => {
    try {
      const res = await api.get('/parent/children');
      setChildren(res.data);
      if (!selectedStudentId && res.data.length > 0) {
        setSelectedStudentId(res.data[0].student_id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFeeDetails = async (studentId) => {
    setLoading(true);
    try {
      const res = await api.get(`/parent/children/${studentId}/fee-details`);
      setFeeDetails(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const activeChild = children.find(c => c.student_id === selectedStudentId);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-purple-600" /> Fee Details & Payments
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review fee category breakdowns, installment due dates, and process online payments.
          </p>
        </div>

        {children.length > 1 && (
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-purple-600"
          >
            {children.map(c => (
              <option key={c.student_id} value={c.student_id}>
                {c.name} ({c.class})
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading fee schedule...</div>
      ) : feeDetails ? (
        <div className="space-y-6">
          {/* Installments Schedule */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-600" /> Fee Installment Schedule
            </h3>

            {feeDetails.installments?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">No specific installment schedule found for this student.</p>
            ) : (
              <div className="space-y-3">
                {feeDetails.installments.map((inst) => {
                  const isPaid = inst.status === 'Paid';
                  const pendingAmt = Number(inst.amount) - Number(inst.paid_amount || 0);

                  return (
                    <div
                      key={inst.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/40"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-base">{inst.installment_name}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isPaid ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                          }`}>
                            {inst.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">Due Date: {inst.due_date ? new Date(inst.due_date).toLocaleDateString('en-IN') : 'N/A'}</p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-xs text-slate-400 block">Amount</span>
                          <span className="font-bold text-slate-900 dark:text-white">₹{Number(inst.amount).toLocaleString('en-IN')}</span>
                        </div>
                        {!isPaid && (
                          <button
                            onClick={() => {
                              setSelectedInstallment(inst);
                              setPaymentModalOpen(true);
                            }}
                            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs rounded-xl shadow-md shadow-purple-500/20 transition"
                          >
                            Pay Installment
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}

      <OnlinePaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        student={activeChild}
        installment={selectedInstallment}
        onSuccess={() => fetchFeeDetails(selectedStudentId)}
      />
    </div>
  );
}
