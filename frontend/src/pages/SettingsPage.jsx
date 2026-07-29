import { useState, useEffect, useRef } from 'react';
import api, { getBaseUrl } from '../lib/api';
import { Panel, SectionTitle, Button } from '../components/ui';
import { CheckCircle2, AlertCircle, Image as ImageIcon, TriangleAlert } from 'lucide-react';

/**
 * Validates an image file's dimensions before upload.
 * Returns an array of warning strings (empty = all good).
 */
function checkImageDimensions(file, type) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      URL.revokeObjectURL(url);
      const warnings = [];

      if (type.includes('seal')) {
        // Seal should be roughly square: 300x300 ideal
        if (w !== h) {
          const ratio = Math.max(w, h) / Math.min(w, h);
          if (ratio > 1.3) {
            warnings.push(
              `⚠️ Seal image is not square (${w}×${h}px). A square image (e.g. 300×300px) is required — a non-square seal will appear stretched or distorted in the receipt.`
            );
          }
        }
        if (w < 150 || h < 150) {
          warnings.push(
            `⚠️ Seal image is too small (${w}×${h}px). Minimum recommended size is 150×150px for a crisp print.`
          );
        }
        if (w > 1500 || h > 1500) {
          warnings.push(
            `⚠️ Seal image is very large (${w}×${h}px). Please resize to around 300×300px to keep the file size small.`
          );
        }
      }

      resolve(warnings);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve([]); };
    img.src = url;
  });
}

export default function SettingsPage() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(null);
  const fileInputRefs = {
    fee_seal: useRef(null),
    salary_seal: useRef(null),
  };

  const handleSetInReceipt = async (type) => {
    if (!settings[type]) {
      setMessage({ type: 'error', text: 'No image selected to set.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
      return;
    }
    try {
      // Re-send the same value to ensure it's stored as active setting
      await api.post('/settings', { key: type, value: settings[type] });
      const label = type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      setMessage({ type: 'success', text: `Successfully set the ${label} in receipt.` });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to set image.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      // Add a timestamp to bypass browser aggressive caching
      const response = await api.get(`/settings?t=${new Date().getTime()}`);
      setSettings(response.data.data || {});
    } catch (err) {
      console.error('Failed to fetch settings', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'File size must be strictly under 2MB.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
      return;
    }

    const validMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validMimes.includes(file.type)) {
      setMessage({ type: 'error', text: 'Only JPG, PNG or WEBP images are allowed.' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploading(type);
    setMessage({ type: '', text: '' });

    try {
      const response = await api.post(`/settings/upload/${type}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSettings(prev => ({ ...prev, [type]: response.data.path }));
      setMessage({ type: 'success', text: 'Image uploaded successfully' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Upload failed' });
      setTimeout(() => setMessage({ type: '', text: '' }), 4000);
    } finally {
      setUploading(null);
    }
  };

  const renderUploadBox = (type, label, description) => {
    const currentImage = settings[type];

    return (
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold text-slate-700">{label}</label>
        <div
          className={`relative group border-2 border-dashed rounded-2xl p-6 transition-all flex flex-col items-center justify-center min-h-[200px] ${currentImage ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-slate-50/50'
            }`}
        >
          {currentImage ? (
            <div className="relative w-full max-w-[250px] aspect-video flex items-center justify-center bg-white rounded-lg overflow-hidden border border-slate-100">
              <img
                src={currentImage?.startsWith('data:') 
                  ? currentImage 
                  : `${getBaseUrl()}${currentImage}?t=${new Date().getTime()}`}
                alt={label}
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  console.error('Image load failed:', e.target.src);
                  // Optional: fallback to a placeholder or icon if image fails
                }}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 text-slate-300">
              <ImageIcon size={48} strokeWidth={1} />
              <p className="text-xs font-medium italic">No image uploaded</p>
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files[0];
              if (!file) return;

              // --- Hard block: size limit ---
              if (file.size > 2 * 1024 * 1024) {
                setMessage({ type: 'error', text: 'Error: Image file size exceeds 2MB. Please compress or resize the image before uploading.' });
                e.target.value = '';
                return;
              }

              // --- Hard block: must be an image ---
              if (!file.type.startsWith('image/')) {
                setMessage({ type: 'error', text: 'Error: Only image files are allowed (PNG, JPG, WEBP…).' });
                e.target.value = '';
                return;
              }

              // --- Dimension / aspect-ratio warnings (shown BEFORE upload proceeds) ---
              const dimWarnings = await checkImageDimensions(file, type);
              if (dimWarnings.length > 0) {
                // Show the first (most critical) warning and STOP upload.
                // The user must fix the image and re-upload.
                setMessage({
                  type: 'warning',
                  text: dimWarnings[0] + ' Please fix the image before uploading.'
                });
                e.target.value = '';
                return;
              }

              // --- Advisory: prefer PNG for transparency ---
              if (file.type !== 'image/png') {
                setMessage({
                  type: 'warning',
                  text: 'Tip: For best receipt quality (no white background box), use a PNG file with a transparent background. Continuing with your current file…'
                });
              }

              handleFileUpload(e, type);
            }}
            disabled={uploading === type}
            ref={fileInputRefs[type]}
          />

          {uploading === type && (
            <div className="absolute inset-0 bg-white/80 rounded-2xl flex items-center justify-center z-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
            </div>
          )}
        </div>
        <p className="text-[11px] text-slate-500 italic px-1">{description}</p>
        <div className="flex gap-4 mt-4 justify-center">
          <Button
            variant="secondary"
            className="hover:bg-slate-100 hover:shadow-sm"
            onClick={(e) => { e.stopPropagation(); fileInputRefs[type].current?.click(); }}
            disabled={uploading === type}
          >
            Upload Image
          </Button>
          <Button
            variant="primary"
            className="hover:scale-[1.02] hover:shadow-lg transition-transform"
            onClick={(e) => { e.stopPropagation(); handleSetInReceipt(type); }}
            disabled={!currentImage || uploading === type}
          >
            Set in Receipt
          </Button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <SectionTitle
        eyebrow="Application Configuration"
        title="Settings & Branding"
        description="Customize the appearance of your receipts by uploading the school seal."
      />

      {message.text && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[9999] w-[90%] max-w-lg animate-in fade-in slide-in-from-top-5 duration-500">
          <div className={`flex items-center justify-between gap-4 rounded-2xl px-6 py-4 shadow-2xl border-2 ${message.type === 'success'
            ? 'bg-white text-emerald-700 border-emerald-100'
            : message.type === 'warning'
              ? 'bg-white text-amber-800 border-amber-100'
              : 'bg-white text-rose-700 border-rose-100'
            }`}>
            <div className="flex items-center gap-3">
              {message.type === 'success'
                ? <CheckCircle2 size={22} className="text-emerald-500" />
                : message.type === 'warning'
                  ? <TriangleAlert size={22} className="text-amber-500" />
                  : <AlertCircle size={22} className="text-rose-500" />}
              <span className="font-bold text-sm tracking-tight">{message.text}</span>
            </div>
            <button 
              onClick={() => setMessage({ type: '', text: '' })}
              className="p-1 hover:bg-slate-100 rounded-full transition-colors"
            >
              <AlertCircle size={18} className="rotate-45 text-slate-400" />
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Fee Receipt Settings */}
        <Panel className="p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Fee Receipt </h3>
            <p className="text-[13px] text-slate-500 mt-1">Configure assets for student fee receipts.</p>
          </div>

          <div className="space-y-8">
            {renderUploadBox(
              'fee_seal',
              'Fee Receipt Seal & Sign',
              'Recommended size: 300x300px (PNG with transparency). Appears at the bottom-right of the receipt.'
            )}
          </div>
        </Panel>

        {/* Salary Receipt Settings */}
        <Panel className="p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Salary Receipt </h3>
            <p className="text-[13px] text-slate-500 mt-1">Configure assets for employee salary slips.</p>
          </div>

          <div className="space-y-8">
            {renderUploadBox(
              'salary_seal',
              'Salary Receipt Seal & Sign',
              'Recommended size: 300x300px (PNG with transparency). Appears at the bottom-right of the salary slip.'
            )}
          </div>
        </Panel>
      </div>

      {/* Online Payment Gateway Settings */}
      <Panel className="p-8 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Online Payment Gateway Configuration</h3>
          <p className="text-[13px] text-slate-500 mt-1">Configure Razorpay or Stripe online checkout parameters for Parent Portal and Fee Management.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Online Payments Status</label>
            <select
              value={settings.enable_online_payments || 'true'}
              onChange={async (e) => {
                setSettings({ ...settings, enable_online_payments: e.target.value });
                await api.post('/settings', { key: 'enable_online_payments', value: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
            >
              <option value="true">Enabled (Accept Online Fee Payments)</option>
              <option value="false">Disabled</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Payment Provider</label>
            <select
              value={settings.payment_provider || 'Razorpay'}
              onChange={async (e) => {
                setSettings({ ...settings, payment_provider: e.target.value });
                await api.post('/settings', { key: 'payment_provider', value: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
            >
              <option value="Razorpay">Razorpay (India - UPI, Cards, NetBanking)</option>
              <option value="Stripe">Stripe (International Credit/Debit Cards)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Gateway Key ID / Public Key</label>
            <input
              type="text"
              placeholder="e.g. rzp_test_xxxxx or pk_test_xxxxx"
              value={settings.payment_public_key || ''}
              onChange={(e) => setSettings({ ...settings, payment_public_key: e.target.value })}
              onBlur={async (e) => {
                await api.post('/settings', { key: 'payment_public_key', value: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Environment Mode</label>
            <select
              value={settings.payment_mode || 'Test'}
              onChange={async (e) => {
                setSettings({ ...settings, payment_mode: e.target.value });
                await api.post('/settings', { key: 'payment_mode', value: e.target.value });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none"
            >
              <option value="Test">Test / Sandbox Mode</option>
              <option value="Live">Live Production Mode</option>
            </select>
          </div>
        </div>

        {/* Integration Test Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
          <button
            onClick={async () => {
              try {
                const res = await api.post('/settings/test-gateway');
                setMessage({ type: 'success', text: res.data.message });
              } catch (err) {
                setMessage({ type: 'error', text: err.response?.data?.message || 'Gateway test failed.' });
              } finally {
                setTimeout(() => setMessage({ type: '', text: '' }), 5000);
              }
            }}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Test Payment Gateway Connection
          </button>

          <button
            onClick={async () => {
              try {
                const res = await api.post('/settings/test-email');
                setMessage({ type: 'success', text: res.data.message });
              } catch (err) {
                setMessage({ type: 'error', text: err.response?.data?.message || 'Email test failed.' });
              } finally {
                setTimeout(() => setMessage({ type: '', text: '' }), 5000);
              }
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Test Email SMTP Connection
          </button>

          <button
            onClick={async () => {
              try {
                const res = await api.post('/settings/test-sms');
                setMessage({ type: 'success', text: res.data.message });
              } catch (err) {
                setMessage({ type: 'error', text: err.response?.data?.message || 'SMS test failed.' });
              } finally {
                setTimeout(() => setMessage({ type: '', text: '' }), 5000);
              }
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Test SMS Connection
          </button>
        </div>
      </Panel>

      <Panel className="p-6 bg-purple-50 dark:bg-purple-950/40 border-purple-100 dark:border-purple-900/50">
        <div className="flex gap-4 items-start">
          <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
            <AlertCircle className="text-purple-600 dark:text-purple-400" size={20} />
          </div>
          <div>
            <h4 className="text-[15px] font-bold text-purple-900 dark:text-purple-200">Security Note</h4>
            <p className="text-[13px] text-purple-700 dark:text-purple-300 mt-1 leading-relaxed">
              Secret Keys, Webhook Secrets, and SMTP passwords are set strictly via backend <code>.env</code> variables and are never exposed to the client interface.
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
