import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import ReceiptPreviewSheet from '../components/ReceiptPreviewSheet';
import {
  clearFeeDraft,
  loadFeePreview,
  normalizeFeeForm,
  saveFeeDraft
} from '../lib/receiptDraft';

function pickFinalFeePayload(preview) {
  return normalizeFeeForm(preview || {});
}

export default function FeePreviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  const preview = useMemo(() => {
    const fallback = loadFeePreview();
    return location.state?.preview || fallback;
  }, [location.state]);

  const handleEdit = () => {
    const draft = pickFinalFeePayload(preview || loadFeePreview());
    saveFeeDraft(draft);
    navigate('/fee-form', { state: draft });
  };

  const actions = {};

  const handleConfirm = async () => {
    if (!preview) return;
    setLoading(true);
    setError('');
    try {
      // Capture the pixel-perfect PDF from the preview before saving
      let pdf_content = null;
      if (actions.generatePdfBase64) {
        pdf_content = await actions.generatePdfBase64();
      }

      const payload = {
        ...pickFinalFeePayload(preview),
        pdf_content // This is the visual snapshot of the preview
      };

      const response = await api.post('/fees', payload);
      const result = response.data.data;
      const downloadUrl = response.data.downloadUrl || (result?.id ? `/fees/${result.id}/pdf` : null);
      
      const confirmedReceipt = {
        ...preview,
        ...result,
        downloadUrl
      };
      setConfirmed(confirmedReceipt);
      clearFeeDraft();
    } catch (err) {
      const serverError = err?.response?.data?.message;
      let displayMsg = 'Unable to confirm and generate PDF. Please check your data.';
      
      if (Array.isArray(serverError)) {
        displayMsg = serverError[0]?.message || displayMsg;
      } else if (typeof serverError === 'string') {
        displayMsg = serverError;
      }
      
      setError(displayMsg);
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
    anchor.download = `${confirmed.receiptNo || confirmed.receipt_no || 'fee-receipt'}.pdf`;
    anchor.click();
    window.URL.revokeObjectURL(blobUrl);
  };

  if (!preview) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-8 py-16 text-center text-slate-600">
        No fee preview draft found. Open the fee form to start a new receipt.
      </div>
    );
  }

  return <ReceiptPreviewSheet type="fee" preview={preview} confirmed={confirmed} error={error} actions={{ ...actions, onConfirm: handleConfirm, onEdit: handleEdit, onDownload: handleDownload, loading }} />;
}
