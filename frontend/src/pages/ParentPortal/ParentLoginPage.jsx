import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCheck, Lock, ArrowRight, Building2 } from 'lucide-react';

export default function ParentLoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/parent/login', { login, password });
      // Save token in session storage
      sessionStorage.setItem('school-receipt-token', res.data.token);
      sessionStorage.setItem('school-receipt-user', JSON.stringify({ ...res.data.parent, role: 'Parent' }));
      
      // Reload window or navigate to parent dashboard
      window.location.href = '/parent/dashboard';
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-md mx-auto w-full my-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-700 text-white shadow-lg shadow-purple-500/20 mb-4">
            <UserCheck className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Parent Portal Access</h1>
          <p className="text-sm text-slate-500 mt-1">DCS International School - Parent Login</p>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl space-y-6">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Registered Email or Mobile</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. parent@example.com"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  className="w-full pl-4 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-purple-600 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-purple-600 outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple-700 hover:bg-purple-800 font-bold text-white rounded-xl shadow-lg shadow-purple-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : (
                <>
                  Sign In to Parent Portal <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2">
            <a href="/login" className="text-xs text-purple-700 font-semibold hover:underline">
              Are you an Admin or Staff? Click here
            </a>
          </div>
        </div>
      </div>

      <footer className="text-center text-xs text-slate-400 py-4">
        © 2026 DCS International School. Protected Parent Information Access.
      </footer>
    </div>
  );
}
