import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle, AlertTriangle, Search, Building2, QrCode } from 'lucide-react';

export default function PublicVerificationPage() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const queryToken = token || searchParams.get('token');

  const [loading, setLoading] = useState(Boolean(queryToken));
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  // Manual Search State
  const [receiptNo, setReceiptNo] = useState('');
  const [admissionNo, setAdmissionNo] = useState('');
  const [manualLoading, setManualLoading] = useState(false);

  useEffect(() => {
    if (queryToken) {
      fetchVerification(queryToken);
    }
  }, [queryToken]);

  const fetchVerification = async (vrfToken) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/verification/verify-token/${vrfToken}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Receipt not found or invalid token.');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleManualVerify = async (e) => {
    e.preventDefault();
    if (!receiptNo || !admissionNo) return;

    setManualLoading(true);
    setError(null);
    try {
      const res = await api.post('/verification/verify-manual', {
        receipt_no: receiptNo,
        admission_no: admissionNo
      });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'No matching receipt found.');
      setData(null);
    } finally {
      setManualLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Valid':
      case 'Paid':
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-full font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            VALID RECEIPT
          </div>
        );
      case 'Cancelled':
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 rounded-full font-semibold text-sm">
            <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            CANCELLED RECEIPT
          </div>
        );
      case 'Refunded':
      case 'Partially Refunded':
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 rounded-full font-semibold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            {status.toUpperCase()}
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full font-semibold text-sm">
            <ShieldAlert className="w-5 h-5 text-slate-500" />
            {status?.toUpperCase() || 'UNVERIFIED'}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-2xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-700 text-white shadow-lg shadow-purple-500/20 mb-4">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Official Receipt Verification
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            DCS International School - Financial System Authenticator
          </p>
        </div>

        {/* Verification Result Card */}
        {loading ? (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 text-center">
            <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-300">Verifying receipt token integrity...</p>
          </div>
        ) : data ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden mb-8">
            <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Building2 className="w-8 h-8 text-purple-400" />
                <div>
                  <h3 className="font-bold text-lg">{data.institution_name}</h3>
                  <p className="text-xs text-slate-400">Authentic System Verification</p>
                </div>
              </div>
              {getStatusBadge(data.status)}
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Receipt Number</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 text-lg">{data.receipt_no}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Amount Paid</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-lg">
                    ₹{data.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Student Name</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.student_name_masked || data.employee_name_masked || 'Verified Student'}
                  </span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mb-1">Payment Date</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {data.date ? new Date(data.date).toLocaleDateString('en-IN') : '-'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span>Payment Mode: <strong>{data.payment_mode || 'System Verified'}</strong></span>
                <span>Verified At: {new Date(data.verified_at).toLocaleTimeString('en-IN')}</span>
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-6 rounded-2xl text-center mb-8">
            <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
            <h3 className="font-bold text-rose-900 dark:text-rose-200 text-lg mb-1">Verification Failed</h3>
            <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
          </div>
        ) : null}

        {/* Manual Search Form */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-4">
            <Search className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Manual Receipt Lookup
          </div>
          <form onSubmit={handleManualVerify} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Receipt Number</label>
                <input
                  type="text"
                  placeholder="e.g. FEE-2026-0001"
                  value={receiptNo}
                  onChange={(e) => setReceiptNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-600 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Student Admission No</label>
                <input
                  type="text"
                  placeholder="e.g. ADM-1001"
                  value={admissionNo}
                  onChange={(e) => setAdmissionNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-600 outline-none"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={manualLoading}
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-medium rounded-xl transition shadow-md shadow-purple-500/20 disabled:opacity-50"
            >
              {manualLoading ? 'Searching...' : 'Verify Receipt'}
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-400 py-6">
        <p>© 2026 DCS International School. Digital Receipt Verification Service.</p>
      </footer>
    </div>
  );
}
