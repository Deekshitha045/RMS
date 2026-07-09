import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Mail, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import SupportModal from '../components/SupportModal';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post('/auth/forgot-password', { email });
      setMessage(response.data.message);
      setSubmitted(true);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to send reset link. Please try again.');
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
            {submitted ? (
              <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-purple-100 bg-purple-50 text-purple-600 mb-4 shadow-sm">
                  <Mail size={32} strokeWidth={1.5} />
                </div>
                <h1 className="text-2xl font-bold text-purple-600 mb-2 tracking-tight">Check Your Email</h1>
                <p className="text-slate-500 text-[13px] font-medium mb-6 px-2">
                  We have sent a password reset link to<br/>
                  <span className="text-slate-800 font-bold">{email}</span>
                </p>

                <div className="w-full space-y-3 mb-6">
                  <a href="https://mail.google.com" target="_blank" rel="noreferrer" className="w-full bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 py-3 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-[14px] font-bold">
                    <ExternalLink size={16} className="text-red-500" />
                    Open Gmail
                  </a>
                  <a href="https://outlook.live.com" target="_blank" rel="noreferrer" className="w-full bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 py-3 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-[14px] font-bold">
                    <ExternalLink size={16} className="text-blue-500" />
                    Open Outlook
                  </a>
                </div>

                <div className="space-y-3 w-full border-t border-slate-100 pt-5">
                  <p className="text-[13px] text-slate-500 font-medium">
                    Didn't receive the email? <button onClick={() => setSubmitted(false)} className="text-purple-600 font-bold hover:underline">Try again</button>
                  </p>
                  <p className="text-[13px] text-slate-500 font-medium">
                    Remembered your password? <Link to="/login" className="text-purple-600 font-bold hover:underline">Back to Login</Link>
                  </p>
                  <p className="text-[13px] text-slate-500 font-medium">
                    Need help? <button type="button" onClick={() => setIsSupportOpen(true)} className="text-purple-600 font-bold hover:underline">Contact Support</button>
                  </p>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-purple-600 mb-1 tracking-tight">Forgot Password</h1>
                <p className="text-slate-500 text-[13px] font-medium mb-6">Enter your registered email to reset password</p>

                <form onSubmit={handleSubmit} noValidate className="w-full space-y-4 text-left">
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-600 ml-1">Registered Email Address</label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors">
                        <Mail size={18} strokeWidth={2} />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@school.com"
                        className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50 shadow-sm"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100 flex items-start gap-2 shadow-sm">
                      <div className="h-2 w-2 mt-1 shrink-0 rounded-full bg-rose-600" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !email}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-[15px] font-bold mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Sending link...' : <>Send Reset Link <ArrowRight size={16} strokeWidth={2.5} /></>}
                  </button>

                  <div className="text-center pt-5 border-t border-slate-100 mt-6 space-y-3">
                    <p className="text-[13px] text-slate-500 font-medium">
                      Remembered your password? <Link to="/login" className="text-purple-600 font-bold hover:underline">Back to Login</Link>
                    </p>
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
