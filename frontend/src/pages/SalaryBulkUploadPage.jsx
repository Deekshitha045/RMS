import { useEffect, useMemo, useState } from 'react';
import { Button, Panel, SectionTitle } from '../components/ui';
import { Info, AlertCircle, FileCheck, Loader2, Download } from 'lucide-react';
import api from '../lib/api';
import SalaryBulkReceiptCard from '../components/SalaryBulkReceiptCard';
import {
  clearBulkSalaryDraft,
  loadBulkSalaryDraft,
  loadBulkSalaryResult,
  parseSalaryBulkWorkbook,
  saveBulkSalaryDraft,
  saveBulkSalaryResult
} from '../lib/salaryBulkDraft';

export default function SalaryBulkUploadPage() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [preview, setPreview] = useState([]);
  const [batchId, setBatchId] = useState('');
  const [batchDownloadUrl, setBatchDownloadUrl] = useState('');
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [inputKey, setInputKey] = useState(0);
  const [sealUrl, setSealUrl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api.get('/settings').then(res => {
      const s = res.data.data;
      const t = new Date().getTime();
      const base = '/api'; // Standard base

      const getUrl = (val) => {
        if (!val) return null;
        if (val.startsWith('data:')) return val;
        // If it's a relative path, use full URL
        return `${window.location.origin}${base}${val}?t=${t}`;
      };

      if (s.salary_seal) setSealUrl(getUrl(s.salary_seal));
      else if (s.fee_seal) setSealUrl(getUrl(s.fee_seal));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Automatic draft loading removed to prevent orphaned previews without an active file selection
  // useEffect(() => {
  //   const draft = loadBulkSalaryDraft();
  //   const result = loadBulkSalaryResult();
  //   if (draft?.rows?.length) {
  //     setPreview(draft.rows);
  //     setFileName(draft.fileName || '');
  //     setMessage(draft.message || 'Preview loaded from session');
  //   }
  //   if (result?.batchId) {
  //     setBatchId(result.batchId);
  //     setBatchDownloadUrl(result.batchDownloadUrl || '');
  //     setGeneratedFiles(result.files || []);
  //     setMessage(result.message || 'Batch generated');
  //   }
  // }, []);

  const hasPreview = preview.length > 0;
  const hasErrors = preview.some((row) => row.issues?.length);
  const totalNetSalary = useMemo(() => preview.reduce((sum, row) => sum + Number(row.net_salary || 0), 0), [preview]);

  const filteredFiles = useMemo(() => {
    if (!searchQuery) return generatedFiles;
    const lowerQuery = searchQuery.toLowerCase();
    return generatedFiles.filter(file => 
      (file.employee_name && file.employee_name.toLowerCase().includes(lowerQuery)) || 
      (file.receipt_no && file.receipt_no.toLowerCase().includes(lowerQuery)) ||
      (file.employee_id && file.employee_id.toLowerCase().includes(lowerQuery))
    );
  }, [generatedFiles, searchQuery]);

  const fullReset = () => {
    clearBulkSalaryDraft();
    setFile(null);
    setFileName('');
    setPreview([]);
    setBatchId('');
    setBatchDownloadUrl('');
    setGeneratedFiles([]);
    setMessage('');
    setInputKey((current) => current + 1);
  };



  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0] || null;
    setFile(selectedFile);
    setMessage('');
    setBatchId('');
    setBatchDownloadUrl('');
    setGeneratedFiles([]);

    if (!selectedFile) {
      setPreview([]);
      setFileName('');
      return;
    }

    setLoading(true);
    try {
      const { rows, fileName: parsedFileName } = await parseSalaryBulkWorkbook(selectedFile);
      setPreview(rows);
      setFileName(parsedFileName);
      setMessage(`Parsed ${rows.length} employee rows from ${parsedFileName}`);
    } catch (error) {
      setPreview([]);
      setMessage(error?.message || 'Unable to parse the workbook');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (url, receiptNo) => {
    try {
      const response = await api.get(url, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${receiptNo || 'salary-receipt'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  const generate = async () => {
    if (generating || !preview.length || hasErrors) return;
    
    setGeneratedFiles([]);
    setBatchId('');
    setBatchDownloadUrl('');
    setElapsedTime(0);
    setProgress(1); // Immediate feedback
    setProgressMessage('Starting...');
    setGenerating(true);

    const bId = `batch-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 0.1);
    }, 100);

    const poll = setInterval(async () => {
      try {
        const { data } = await api.get(`/salary/batch/${bId}/progress`);
        if (data && typeof data.progress === 'number' && data.progress > 0) {
          setProgress(prev => {
            // ONLY increase, never decrease
            if (data.progress > prev) return data.progress;
            return prev;
          });
          setProgressMessage(data.message || 'Processing...');
        }
      } catch (err) {
        // Silently ignore polling errors
      }
    }, 1000);

    try {
      const response = await api.post('/salary/bulk-generate', {
        rows: preview,
        batchId: bId
      });
      
      clearInterval(poll);
      clearInterval(timer);
      setProgress(100);
      setProgressMessage('Complete!');
      const payload = response.data;
      setBatchId(payload.batchId || '');
      setBatchDownloadUrl(payload.batchDownloadUrl || '');
      setGeneratedFiles(payload.files || []);
      setMessage(`Successfully generated ${payload.files?.length || 0} receipts.`);
      setGenerating(false);
      
      // Merge generated data back into preview for inline downloads
      const updatedPreview = preview.map(row => {
        const found = payload.files.find(f => f.employee_id === row.employee_id && f.month === row.month);
        return found ? { ...row, ...found } : row;
      });
      setPreview(updatedPreview);
      
    } catch (error) {
      clearInterval(timer);
      setGenerating(false);
      setMessage(error.response?.data?.message || error.message || 'Error generating receipts');
    }
  };

  const previewCards = preview.map((row, index) => (
    <div key={`${row.employee_id}-${row.month}-${index}`} className="relative">
      <div className="mb-3 flex items-center gap-3">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
          {index + 1}
        </span>
        <span className="text-sm font-medium text-slate-500">Receipt Preview {index + 1} of {preview.length}</span>
        {row.downloadUrl && (
          <span className="ml-auto inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            Generated
          </span>
        )}
      </div>
      <SalaryBulkReceiptCard
        record={row}
        generated={!!row.receipt_no}
        sealUrl={sealUrl}
        actions={row.downloadUrl ? {
          tertiary: {
            label: 'Download PDF',
            onClick: () => handleDownload(row.downloadUrl, row.receipt_no)
          }
        } : null}
      />
      {index < preview.length - 1 && (
        <div className="my-10 border-t-2 border-dashed border-slate-200" />
      )}
    </div>
  ));

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Salary module"
        title="Bulk salary upload"
        description="Upload Excel or CSV, preview each salary receipt, confirm once, and generate downloadable PDFs."
      />

      <Panel>
        {message && (
          <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] flex min-w-[340px] max-w-md items-start gap-3 rounded-2xl border border-slate-200/60 bg-white/90 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-xl animate-in slide-in-from-top-8 fade-in duration-500">
            <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${message.toLowerCase().includes('error') || message.toLowerCase().includes('unable') || message.toLowerCase().includes('fail') ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
              {message.toLowerCase().includes('error') || message.toLowerCase().includes('unable') || message.toLowerCase().includes('fail') ? <AlertCircle size={18} strokeWidth={2.5} /> : <FileCheck size={18} strokeWidth={2.5} />}
            </div>
            <div className="flex flex-col grow gap-0.5 pr-2">
              <p className="text-[14px] font-bold text-slate-800">
                {message.toLowerCase().includes('error') || message.toLowerCase().includes('unable') || message.toLowerCase().includes('fail') ? 'Upload Error' : 'Success'}
              </p>
              <p className="text-[13px] font-medium text-slate-500 leading-snug">{message}</p>
            </div>
            <button 
              onClick={() => setMessage('')}
              className="mt-0.5 shrink-0 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto] lg:items-end">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Excel/CSV file</span>
            <input
              key={inputKey}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
              onChange={handleFileChange}
            />
          </label>

          <Button type="button" variant="soft" onClick={fullReset} disabled={!preview.length && !batchId}>
            Reset
          </Button>
           <Button type="button" onClick={generate} disabled={!hasPreview || hasErrors || generating}>
            {generating ? (
              <div className="flex flex-col items-center gap-1">
                <span className="flex items-center gap-2">
                  <Loader2 className="animate-spin" size={16} />
                  {progress}% Complete
                </span>
                <span className="text-[10px] opacity-70">{progressMessage}</span>
              </div>
            ) : 'Confirm & Generate PDFs'}
          </Button>
        </div>
        
        {generating && (
          <div className="mt-6 overflow-hidden rounded-full bg-slate-100 p-1 shadow-inner">
            <div 
              className="h-2 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        {fileName ? <div className="mt-3 text-sm text-slate-500">Loaded file: {fileName}</div> : null}
        {hasErrors ? (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Fix the highlighted rows before generating PDFs.
          </div>
        ) : null}

        {batchId ? <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Batch ID: {batchId}</div> : null}
      </Panel>

      {generatedFiles.length ? (
        <Panel className="space-y-4 border-emerald-100 bg-emerald-50/20">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-emerald-950">Downloads ready</h3>
              <p className="text-sm text-emerald-600">Individual PDFs and a ZIP archive are now available.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search name, ID or receipt..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm leading-5 bg-white placeholder-slate-400 text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                />
              </div>
              {batchDownloadUrl ? (
                <Button
                  onClick={async () => {
                    const response = await api.get(batchDownloadUrl, { responseType: 'blob' });
                    const blob = new Blob([response.data], { type: 'application/zip' });
                    const blobUrl = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = `${batchId || 'salary-batch'}.zip`;
                    link.click();
                    URL.revokeObjectURL(blobUrl);
                  }}
                >
                  Download All (ZIP)
                </Button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 max-h-[300px] overflow-auto pr-2">
            {filteredFiles.length === 0 && searchQuery ? (
              <div className="py-6 text-center text-sm text-emerald-700">No receipts found matching "{searchQuery}"</div>
            ) : null}
            {filteredFiles.map((file) => (
              <div key={file.id} className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white px-4 py-4 lg:flex-row lg:items-center lg:justify-between shadow-sm">
                <div>
                  <p className="text-sm font-semibold text-slate-950">{file.employee_name}</p>
                  <p className="text-sm text-slate-500">{file.receipt_no} · {file.month}</p>
                </div>
                <Button
                  variant="soft"
                  size="sm"
                  onClick={async () => {
                    const response = await api.get(file.downloadUrl, { responseType: 'blob' });
                    const blob = new Blob([response.data], { type: 'application/pdf' });
                    const blobUrl = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = `${file.receipt_no}.pdf`;
                    link.click();
                    URL.revokeObjectURL(blobUrl);
                  }}
                >
                  Download PDF
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      <Panel className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">Receipt previews</h3>
            <p className="text-sm text-slate-500">{preview.length} employee receipts ready for confirmation.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Rows</p>
              <p className="mt-1 font-semibold text-slate-950">{preview.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Errors</p>
              <p className="mt-1 font-semibold text-slate-950">{preview.filter((row) => row.issues?.length).length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Total Net</p>
              <p className="mt-1 font-semibold text-slate-950">₹ {new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(totalNetSalary)}</p>
            </div>
          </div>
        </div>

        <div className="max-h-[76vh] overflow-auto pr-1">
          {previewCards.length ? (
            <div className="space-y-8">
              {previewCards}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-8 py-14 text-center text-slate-500">
              Upload a workbook to preview each receipt card.
            </div>
          )}
        </div>
      </Panel>
    </div>
  );
}