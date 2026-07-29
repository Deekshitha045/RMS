import { useState } from 'react';
import api from '../lib/api';
import { CreditCard, ShieldCheck, AlertCircle, CheckCircle2, Lock, X } from 'lucide-react';

export default function OnlinePaymentModal({ isOpen, onClose, student, installment, assignment, onSuccess }) {
  if (!isOpen || !student) return null;

  const initialAmount = installment ? Number(installment.amount - (installment.paid_amount || 0)) : (assignment ? Number(assignment.pending_amount || 0) : 0);
  const [amount, setAmount] = useState(initialAmount > 0 ? initialAmount : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);

  const handlePay = async () => {
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid payment amount.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Create Payment Order on Backend
      const orderRes = await api.post('/payments/create-order', {
        student_id: student.student_id,
        assignment_id: assignment?.id,
        installment_id: installment?.id,
        amount: Number(amount),
        fee_categories: assignment ? [assignment.fee_structure_id] : []
      });

      const orderData = orderRes.data;

      // 2. Client-side Gateway Launch or Test Simulation Fallback
      if (window.Razorpay && orderData.key_id && !orderData.key_id.includes('dummy')) {
        const options = {
          key: orderData.key_id,
          amount: Math.round(Number(amount) * 100),
          currency: 'INR',
          name: 'DCS International School',
          description: `Fee Payment - ${student.name}`,
          order_id: orderData.order_id,
          handler: async (response) => {
            verifyPaymentOnServer({
              payment_id: orderData.payment_id,
              provider_order_id: response.razorpay_order_id,
              provider_payment_id: response.razorpay_payment_id,
              provider_signature: response.razorpay_signature,
              payment_method: 'Online Gateway'
            });
          },
          prefill: {
            name: student.parent_name || student.name,
            email: student.parent_email || '',
            contact: student.parent_phone || ''
          },
          theme: { color: '#4C1D95' }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        setLoading(false);
      } else {
        // Test Simulation mode fallback
        setTimeout(async () => {
          const simPaymentId = 'pay_sim_' + Math.floor(100000 + Math.random() * 900000);
          await verifyPaymentOnServer({
            payment_id: orderData.payment_id,
            provider_order_id: orderData.order_id,
            provider_payment_id: simPaymentId,
            provider_signature: 'sig_simulated_valid',
            payment_method: 'Online Gateway'
          });
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize payment gateway.');
      setLoading(false);
    }
  };

  const verifyPaymentOnServer = async (verifyPayload) => {
    try {
      const verifyRes = await api.post('/payments/verify', verifyPayload);
      setSuccessData(verifyRes.data);
      if (onSuccess) onSuccess(verifyRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-purple-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-purple-200 hover:text-white p-1 rounded-full hover:bg-purple-800/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-purple-700 rounded-2xl">
              <CreditCard className="w-6 h-6 text-purple-200" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Online Fee Payment</h3>
              <p className="text-xs text-purple-200">Instant Verification & Receipt Generation</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {successData ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white">Payment Successful!</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Receipt <strong>{successData.receipt_no}</strong> has been generated and emailed to your registered address.
              </p>
              <div className="pt-4 flex gap-3">
                <button
                  onClick={onClose}
                  className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium rounded-xl transition"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Student Summary */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>Student Name:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{student.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Admission No:</span>
                  <span className="font-mono text-slate-900 dark:text-white">{student.admission_no}</span>
                </div>
                <div className="flex justify-between">
                  <span>Class:</span>
                  <span className="text-slate-900 dark:text-white">{student.class} {student.section || ''}</span>
                </div>
                {installment && (
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-2 font-medium text-purple-700 dark:text-purple-300">
                    <span>Installment:</span>
                    <span>{installment.installment_name}</span>
                  </div>
                )}
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Payable Amount (₹)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-slate-400">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-lg focus:ring-2 focus:ring-purple-600 outline-none"
                    disabled={loading}
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handlePay}
                disabled={loading || !amount || Number(amount) <= 0}
                className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-2xl shadow-lg shadow-purple-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Pay ₹{Number(amount || 0).toLocaleString('en-IN')} Securely
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                256-Bit Encrypted Payment Security
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
