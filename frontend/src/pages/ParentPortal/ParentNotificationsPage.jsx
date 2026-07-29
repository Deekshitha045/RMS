import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Bell, CheckCircle2, Clock, Info } from 'lucide-react';

export default function ParentNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/activities?module=Fees');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Bell className="w-6 h-6 text-purple-600" /> Notifications & Fee Reminders
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Recent announcements, upcoming due reminders, and payment confirmations.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
          No new notifications.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div key={item.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-4">
              <div className="p-2.5 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded-xl shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{item.description}</p>
                <span className="text-[10px] text-slate-400 block mt-2">
                  {new Date(item.timestamp).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
