import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Trash2, ExternalLink, Filter } from 'lucide-react';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'Fee Payment',
      title: 'Fee Payment Received',
      message: 'Student Rahul Sharma paid ₹15,000 via UPI (FEE-2026-0001)',
      link: '/fees/list',
      is_read: 0,
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      type: 'Salary Payment',
      title: 'Salary Slip Generated',
      message: 'Salary slip generated for Employee Priya Nair for July 2026',
      link: '/salary/list',
      is_read: 0,
      created_at: new Date().toISOString()
    },
    {
      id: 3,
      type: 'Overdue Alert',
      title: 'Fee Overdue Alert',
      message: '5 students in Class 10-A have overdue fees past due date.',
      link: '/pending-payments',
      is_read: 1,
      created_at: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 4,
      type: 'System Alert',
      title: 'Database Backup Completed',
      message: 'Automatic daily database backup created successfully (school_backup_2026.sql)',
      link: '/backup-restore',
      is_read: 1,
      created_at: new Date(Date.now() - 172800000).toISOString()
    }
  ]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">System Notifications</h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Real-time activity alerts, fee receipts, payroll updates, and system warnings.
          </p>
        </div>

        <button
          onClick={markAllRead}
          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-purple-600 hover:bg-purple-50 transition-all flex items-center gap-2"
        >
          <CheckCheck size={16} /> Mark All as Read
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-xs font-semibold text-slate-400">No notifications available.</div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              onClick={() => item.link && navigate(item.link)}
              className={`p-4 md:p-5 flex items-start justify-between gap-4 cursor-pointer transition-all ${
                item.is_read ? 'bg-white hover:bg-slate-50' : 'bg-purple-50/40 hover:bg-purple-50'
              }`}
            >
              <div className="flex items-start gap-3.5 flex-1">
                <div className={`p-2.5 rounded-xl text-white font-bold shrink-0 ${item.is_read ? 'bg-slate-400' : 'bg-purple-600'}`}>
                  <Bell size={18} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">{item.title}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                      {item.type}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600 leading-relaxed">{item.message}</p>
                  <span className="text-[10px] font-semibold text-slate-400 block">
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.link && (
                  <button className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50" title="Go to Page">
                    <ExternalLink size={16} />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(item.id);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
