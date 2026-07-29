import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Users, UserPlus, ExternalLink, ShieldCheck, CheckCircle2, AlertCircle, RefreshCw, KeyRound, Power } from 'lucide-react';

export default function ParentManagementPage() {
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('Parent@123');
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Password reset modal state
  const [resetModalParent, setResetModalParent] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [parentRes, studentRes] = await Promise.all([
        api.get('/parent/list'),
        api.get('/students')
      ]);
      setParents(parentRes.data);
      setStudents(studentRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateParent = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) return;

    setSaving(true);
    setMessage('');
    setError('');

    try {
      await api.post('/parent/create', {
        name,
        email,
        phone,
        password,
        student_ids: selectedStudentId ? [selectedStudentId] : []
      });
      setMessage('Parent account created and linked successfully.');
      setName('');
      setEmail('');
      setPhone('');
      setSelectedStudentId('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create parent account.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (parentId, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await api.put(`/parent/${parentId}/status`, { status: nextStatus });
      setMessage(`Account ${parentId} status changed to ${nextStatus}.`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModalParent || !newPassword) return;

    try {
      await api.put(`/parent/${resetModalParent.parent_id}/password`, { password: newPassword });
      setMessage(`Password for ${resetModalParent.name} reset successfully.`);
      setResetModalParent(null);
      setNewPassword('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-purple-600" /> Parent Portal Accounts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage parent portal user credentials and link guardian accounts to student profiles.
          </p>
        </div>

        <button
          onClick={() => window.open('/parent/login', '_blank')}
          className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 font-bold text-white text-xs rounded-xl shadow-lg shadow-purple-500/20 transition flex items-center gap-2"
        >
          <ExternalLink className="w-4 h-4" /> Launch Parent Portal Login
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-5 rounded-2xl shadow-lg flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-700/60 rounded-xl">
            <ShieldCheck className="w-6 h-6 text-purple-200" />
          </div>
          <div>
            <h3 className="font-bold text-sm">Parent Portal Access Information</h3>
            <p className="text-xs text-purple-200 mt-0.5">
              Parents can log in at <code className="bg-purple-950/80 px-1.5 py-0.5 rounded text-purple-300 font-mono">/parent/login</code> using their registered email/mobile and default password <code className="bg-purple-950/80 px-1.5 py-0.5 rounded text-purple-300 font-mono">Parent@123</code>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Form */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 h-fit">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-purple-600" /> Create / Link Parent Account
          </h3>

          {message && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {message}
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleCreateParent} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Parent Name</label>
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="parent@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Mobile Phone</label>
              <input
                type="text"
                placeholder="10-digit mobile"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Password</label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-purple-600 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Link to Student</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-purple-600"
              >
                <option value="">Select Student (Optional)</option>
                {students.map(s => (
                  <option key={s.student_id} value={s.student_id}>
                    {s.name} ({s.admission_no} - Class {s.class})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs transition shadow-md shadow-purple-500/20 disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create & Link Parent Account'}
            </button>
          </form>
        </div>

        {/* Existing Accounts Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Registered Parent Accounts ({parents.length})</h3>
            <button onClick={fetchData} className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-500">Loading parent accounts...</div>
          ) : parents.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No parent accounts created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Parent Details</th>
                    <th className="px-4 py-3">Linked Children</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Login</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {parents.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                        <div className="font-mono text-[11px] text-purple-600 dark:text-purple-400">{p.parent_id}</div>
                        <div className="text-slate-400 text-[11px]">{p.email}</div>
                        <div className="text-slate-400 text-[11px] font-mono">{p.phone}</div>
                      </td>
                      <td className="px-4 py-3">
                        {p.children && p.children.length > 0 ? (
                          <div className="space-y-1">
                            {p.children.map(c => (
                              <span key={c.student_id} className="inline-block px-2 py-0.5 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded text-[10px] font-medium mr-1 mb-1">
                                {c.name} ({c.class})
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">No student linked</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          p.status === 'Active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-[11px]">
                        {p.last_login ? new Date(p.last_login).toLocaleDateString('en-IN') : 'Never'}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          onClick={() => handleToggleStatus(p.parent_id, p.status)}
                          title="Toggle Status"
                          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setResetModalParent(p);
                            setNewPassword('Parent@123');
                          }}
                          title="Reset Password"
                          className="p-1.5 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 hover:bg-purple-200 transition"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Password Reset Modal */}
      {resetModalParent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-w-sm w-full space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-purple-600" /> Reset Password for {resetModalParent.name}
            </h3>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                <input
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs outline-none focus:ring-2 focus:ring-purple-600 font-mono"
                  required
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setResetModalParent(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs shadow-md shadow-purple-500/20"
                >
                  Save Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
