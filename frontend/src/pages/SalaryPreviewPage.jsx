import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import ReceiptPreviewSheet from '../components/ReceiptPreviewSheet';
import {
  clearSalaryDraft,
  loadSalaryPreview,
  normalizeSalaryForm,
  saveSalaryDraft
} from '../lib/receiptDraft';

function pickFinalSalaryPayload(preview) {
  return normalizeSalaryForm(preview || {});
}

export default function SalaryPreviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const preview = useMemo(() => {
    const fallback = loadSalaryPreview();
    return location.state?.preview || fallback;
  }, [location.state]);

  const handleEdit = () => {
    const draft = pickFinalSalaryPayload(preview || loadSalaryPreview());
    saveSalaryDraft(draft);
    navigate('/salary-form', { state: draft });
  };

  const actions = {};

  const handleConfirm = async () => {
    if (!preview) return;
    setLoading(true);
    try {
      // Capture the pixel-perfect PDF from the preview before saving
      let pdfContent = null;
      if (actions.generatePdfBase64) {
        pdfContent = await actions.generatePdfBase64();
      }

      const payload = {
        ...pickFinalSalaryPayload(preview),
        pdfContent // This is the visual snapshot of the preview
      };

      const response = await api.post('/salary/manual', payload);
      const result = response.data.data;
      const downloadUrl = response.data.downloadUrl || (result?.id ? `/salary/${result.id}/pdf` : null);
      
      const confirmedReceipt = {
        ...preview,
        ...result,
        downloadUrl
      };
      setConfirmed(confirmedReceipt);
      clearSalaryDraft();
    } catch (err) {
      console.error('Confirmation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!confirmed?.downloadUrl) return;
    const response = await api.get(confirmed.downloadUrl, { responseType: 'blob' });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const blobUrl = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = `${confirmed.receiptNo || confirmed.receipt_no || 'salary-receipt'}.pdf`;
    anchor.click();
    window.URL.revokeObjectURL(blobUrl);
  };

  if (!preview) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-8 py-16 text-center text-slate-600">
        No salary preview draft found. Open the salary form to start a new receipt.
      </div>
    );
  }

  return <ReceiptPreviewSheet type="salary" preview={preview} confirmed={confirmed} actions={{ onConfirm: handleConfirm, onEdit: handleEdit, onDownload: handleDownload, loading }} />;
}
