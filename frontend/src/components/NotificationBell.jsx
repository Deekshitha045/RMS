import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, Trash2, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  // Load sample or fetched notifications
  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.data || []);
        return;
      }
    } catch (e) {}

    // Sample initial notifications
    setNotifications([
      {
        id: 1,
        title: 'Fee Payment Received',
        message: 'Student Rahul Sharma paid ₹15,000 via UPI (FEE-2026-0001)',
        link: '/fees/list',
        is_read: 0,
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        title: 'Salary Slip Generated',
        message: 'Salary slip generated for Employee Priya Nair for July 2026',
        link: '/salary/list',
        is_read: 0,
        created_at: new Date().toISOString()
      },
      {
        id: 3,
        title: 'Fee Overdue Alert',
        message: '5 students in Class 10-A have overdue fees past due date.',
        link: '/pending-payments',
        is_read: 0,
        created_at: new Date().toISOString()
      }
    ]);
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
  };

  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleNotificationClick = (item) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, is_read: 1 } : n))
    );
    setIsOpen(false);
    if (item.link) navigate(item.link);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all"
        title="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-rose-500 text-[10px] font-black text-white flex items-center justify-center border-2 border-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 z-40 animate-fadeIn space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[11px] font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="p-1 text-slate-400 hover:text-purple-600 rounded-lg hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                    title="Mark all as read"
                  >
                    <CheckCheck size={14} />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 pr-1">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs font-medium text-slate-400">
                  No notifications available
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`py-3 px-2 rounded-xl transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      item.is_read ? 'opacity-70 hover:bg-slate-50' : 'bg-purple-50/40 hover:bg-purple-50'
                    }`}
                    onClick={() => handleNotificationClick(item)}
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900">{item.title}</p>
                        {!item.is_read && (
                          <span className="h-2 w-2 rounded-full bg-purple-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-600 leading-snug">{item.message}</p>
                      <span className="text-[10px] font-semibold text-slate-400 block">
                        {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(item.id);
                      }}
                      className="p-1 text-slate-300 hover:text-rose-600 rounded"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 text-center">
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate('/notifications');
                }}
                className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center justify-center gap-1 mx-auto"
              >
                View all notifications <ExternalLink size={12} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
