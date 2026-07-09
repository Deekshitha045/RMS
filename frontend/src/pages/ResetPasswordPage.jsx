import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../lib/api';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import SupportModal from '../components/SupportModal';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing reset token.');
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }
    if (password.length < 8) {
      return setError('Password must be at least 8 characters long');
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 5000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      <div className="w-full max-w-[380px] z-10 scale-[0.95] sm:scale-100 transition-transform">
        <div className="bg-white rounded-[24px] overflow-hidden shadow-xl border border-slate-200">
          
          {/* Card Header */}
          <div className="bg-purple-600 py-6 px-6 flex justify-center items-center text-center">
            <h2 className="text-white text-base font-bold drop-shadow-sm">
              Receipt Management System
            </h2>
          </div>

          <div className="p-6 pt-6 flex flex-col items-center text-center">
            {success ? (
              <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 mb-4 shadow-sm border-2 border-emerald-100">
                  <CheckCircle2 size={32} strokeWidth={1.5} />
                </div>
                <h1 className="text-2xl font-bold text-emerald-600 mb-2 tracking-tight">Password Updated</h1>
                <p className="text-slate-500 text-[13px] font-medium mb-6">
                  Your password has been reset successfully. Redirecting to login...
                </p>
                <Link to="/login" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center text-[15px] font-bold">
                  Login Now
                </Link>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-purple-600 mb-1 tracking-tight">Set New Password</h1>
                <p className="text-slate-500 text-[13px] font-medium mb-6">Create a strong password for your account</p>

                <form onSubmit={handleSubmit} noValidate className="w-full space-y-4 text-left">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-600 ml-1">New Password</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors">
                        <Lock size={18} strokeWidth={2} />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-12 pr-12 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50 shadow-sm"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600 transition-colors"
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-600 ml-1">Confirm New Password</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors">
                        <Lock size={18} strokeWidth={2} />
                      </div>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-12 pr-12 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50 shadow-sm"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-purple-600 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100 flex items-start gap-2 shadow-sm">
                      <AlertCircle size={14} className="mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !token}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center text-[15px] font-bold mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Updating Password...' : 'Update Password'}
                  </button>

                  <div className="text-center pt-5 border-t border-slate-100 mt-6">
                    <p className="text-[13px] text-slate-500 font-medium">
                      Need help? <button type="button" onClick={() => setIsSupportOpen(true)} className="text-purple-600 font-bold hover:underline">Contact Support</button>
                    </p>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 text-center">
          <p className="text-slate-400 text-[10px] font-medium">Powered by <a href="https://www.devcreationsblr.com/" target="_blank" rel="noopener noreferrer" className="text-slate-600 font-bold hover:text-purple-600 transition-all">Dev Creations & Solutions</a></p>
        </div>
      </div>

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />
    </div>
  );
}
