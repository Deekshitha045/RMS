import React, { useState, useEffect } from 'react';
import api, { getBaseUrl } from '../lib/api';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { Database, Download, RefreshCw, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function BackupRestorePage() {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, backup: null });

  useEffect(() => {
    fetchBackups();
  }, []);

  const fetchBackups = async () => {
    setLoading(true);
    try {
      const res = await api.get('/backups');
      setBackups(res.data.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBackup = async () => {
    if (creating) return;
    setCreating(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await api.post('/backups/create');
      setMessage({ type: 'success', text: res.data.message || 'Backup file created successfully!' });
      await fetchBackups();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create backup.' });
    } finally {
      setCreating(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    }
  };

  const handleDownload = async (backup) => {
    try {
      const token = sessionStorage.getItem('school-receipt-token');
      const response = await fetch(`${getBaseUrl()}/backups/download/${backup.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = backup.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to download backup file.' });
    }
  };

  const handleRestore = async () => {
    if (!confirmDialog.backup) return;
    try {
      const res = await api.post(`/backups/restore/${confirmDialog.backup.id}`);
      setMessage({ type: 'success', text: res.data.message || 'Database restored successfully!' });
      await fetchBackups();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to restore database.' });
    } finally {
      setConfirmDialog({ isOpen: false, backup: null });
      setTimeout(() => setMessage({ type: '', text: '' }), 5000);
    }
  };

  const columns = [
    {
      header: 'Backup File Name',
      key: 'filename',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
            <Database size={18} />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm block">{row.filename}</span>
            <span className="text-[11px] font-semibold text-slate-500">Size: {row.file_size} • By: {row.created_by}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Created Timestamp',
      key: 'created_at',
      render: (row) => (
        <span className="text-xs font-semibold text-slate-600">
          {new Date(row.created_at).toLocaleString()}
        </span>
      )
    },
    {
      header: 'Actions',
      key: 'actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDownload(row)}
            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Download size={14} /> Download JSON
          </button>

          <button
            onClick={() => setConfirmDialog({ isOpen: true, backup: row })}
            className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <RefreshCw size={14} /> Restore DB
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {message.text && (
        <div className={`p-4 rounded-2xl flex items-center justify-between text-xs font-bold ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage({ type: '', text: '' })}>✕</button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">Database Backup & Restore</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-extrabold flex items-center gap-1">
              <ShieldCheck size={12} /> Super Admin Only
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Create automated database snapshots, download backups, or restore system data securely.
          </p>
        </div>

        <button
          onClick={handleCreateBackup}
          disabled={creating}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-[0.98] flex items-center gap-2 disabled:opacity-50"
        >
          <Database size={16} /> {creating ? 'Creating Backup...' : 'Create Database Backup'}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={backups}
        isLoading={loading}
        searchPlaceholder="Search backup snapshots..."
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, backup: null })}
        onConfirm={handleRestore}
        title="Restore System Database"
        message={`WARNING: Restoring from "${confirmDialog.backup?.filename}" will update database records with snapshot data. Please confirm.`}
        type="danger"
        confirmText="Yes, Restore Database"
      />
    </div>
  );
}
