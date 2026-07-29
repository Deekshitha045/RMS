import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Activity, Filter, Search, User, CreditCard, ShieldCheck, FileText, CheckCircle2, Clock } from 'lucide-react';

export default function ActivityTimelinePage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    fetchActivities();
  }, [moduleFilter, typeFilter]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const res = await api.get('/activities', {
        params: {
          module: moduleFilter || undefined,
          type: typeFilter || undefined
        }
      });
      setActivities(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'Online Payment Successful':
      case 'Fee Payment':
        return <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
      case 'Parent Login':
      case 'User Created':
        return <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'Receipt Generated':
        return <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
      default:
        return <Activity className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-7 h-7 text-purple-600" /> System Activity Timeline
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            User-friendly live stream of system events, payments, parent actions, and receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="">All Modules</option>
            <option value="Fees">Fees</option>
            <option value="Salary">Salary</option>
            <option value="Students">Students</option>
            <option value="ParentPortal">Parent Portal</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500">Loading activity feed...</div>
      ) : activities.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-500">
          No recorded activity entries.
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {activities.map((item) => (
            <div key={item.id} className="relative flex items-start gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="absolute -left-6 sm:-left-8 top-5 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-2 border-purple-600 flex items-center justify-center text-purple-600 text-xs font-bold">
                •
              </div>

              <div className="p-2.5 bg-purple-50 dark:bg-purple-950/50 rounded-xl shrink-0">
                {getIcon(item.activity_type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.title}</h4>
                  <span className="text-[11px] font-medium text-slate-400">
                    {new Date(item.timestamp).toLocaleString('en-IN')}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.description}</p>

                <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] text-slate-400">
                  <span>Actor: <strong className="text-slate-700 dark:text-slate-300">{item.actor_name}</strong> ({item.actor_role})</span>
                  {item.related_module && <span>Module: <strong>{item.related_module}</strong></span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
