import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import SupportModal from '../components/SupportModal';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    
    // Normalize input
    const normalizedUsername = form.username.trim().toLowerCase();
    
    try {
      await login(normalizedUsername, form.password);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      <div className="w-full max-w-[380px] z-10 scale-[0.95] sm:scale-100 transition-transform">
        <div className="bg-white rounded-[24px] overflow-hidden shadow-xl border border-slate-200">

          {/* Card Header with Text - More compact */}
          <div className="bg-purple-600 py-6 px-6 flex justify-center items-center text-center">
            <h2 className="text-white text-base font-bold  drop-shadow-sm">
              Receipt Management System
            </h2>
          </div>

          <div className="p-6 pt-6 flex flex-col items-center">
            <h1 className="text-2xl font-bold text-purple-600 mb-1 tracking-tight">Login</h1>
            <p className="text-slate-500 text-[13px] font-medium mb-6 text-center">Enter your credentials to access the system</p>

            <form onSubmit={submit} noValidate className="w-full space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-slate-600 ml-1">Email Address</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors">
                    <Mail size={18} strokeWidth={2} />
                  </div>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))}
                    placeholder="admin@school.com"
                    className="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-slate-900 font-medium text-sm outline-none transition-all focus:border-purple-500 focus:ring-4 focus:ring-purple-50 shadow-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-slate-600 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors">
                    <Lock size={18} strokeWidth={2} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="••••••••••••"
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

              <div className="flex justify-end pt-1">
                <Link to="/forgot-password" title="Forgot password?" className="text-xs font-bold text-purple-600 hover:text-purple-700 transition-colors">Forgot password?</Link>
              </div>

              {error && (
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100 flex items-center gap-2 shadow-sm">
                  <div className="h-2 w-2 rounded-full bg-rose-600" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-[15px] font-bold mt-2"
              >
                {loading ? 'Logging in...' : <>Login <ArrowRight size={16} strokeWidth={2.5} /></>}
              </button>

              <div className="text-center pt-4">
                <p className="text-xs text-slate-500 font-medium">Need help? <button type="button" onClick={() => setIsSupportOpen(true)} className="text-purple-600 font-bold hover:underline">Contact Support</button></p>
              </div>
            </form>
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