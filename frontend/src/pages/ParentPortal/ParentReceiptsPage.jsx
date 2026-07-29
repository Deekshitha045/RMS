import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Receipt, Download } from 'lucide-react';

export default function ParentReceiptsPage() {
  const [children, setChildren] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      fetchReceipts(selectedStudentId);
    }
  }, [selectedStudentId]);

  const fetchChildren = async () => {
    try {
      const res = await api.get('/parent/children');
      setChildren(res.data);
      if (res.data.length > 0) setSelectedStudentId(res.data[0].student_id);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReceipts = async (studentId) => {
    setLoading(true);
    try {
      const res = await api.get(`/parent/children/${studentId}/fee-details`);
      setReceipts(res.data.receipts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async (id, receiptNo) => {
    setDownloadingId(id);
    try {
      const response = await api.get(`/fees/${id}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${receiptNo || 'fee-receipt'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download PDF:', err);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-6 h-6 text-purple-600" /> Fee Receipts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Download official PDF fee receipts and verify QR signatures.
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
        <div className="py-12 text-center text-slate-500">Loading fee receipts...</div>
      ) : receipts.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
          No fee payment receipts found for this student.
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4">Receipt No</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Payment Mode</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {receipts.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-white">{r.receipt_no}</td>
                    <td className="px-6 py-4">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{Number(r.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">{r.payment_mode}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        r.status === 'Cancelled' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }`}>
                        {r.status || 'Paid'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleDownloadPdf(r.id, r.receipt_no)}
                        disabled={downloadingId === r.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 hover:bg-purple-200 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" /> {downloadingId === r.id ? 'Downloading...' : 'PDF'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
