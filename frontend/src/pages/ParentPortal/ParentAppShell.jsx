import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Receipt,
  Bell,
  User,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  Menu,
  X
} from 'lucide-react';

export default function ParentAppShell() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/parent/dashboard', icon: LayoutDashboard },
    { label: 'My Children', path: '/parent/children', icon: Users },
    { label: 'Pay Fees', path: '/parent/pay-fees', icon: CreditCard },
    { label: 'Receipts', path: '/parent/receipts', icon: Receipt },
    { label: 'Notifications', path: '/parent/notifications', icon: Bell },
    { label: 'Profile', path: '/parent/profile', icon: User }
  ];

  const handleLogout = () => {
    logout();
    navigate('/parent/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row transition-colors">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-purple-950 text-white flex flex-col transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between border-b border-purple-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-700 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-purple-200" />
            </div>
            <div>
              <h2 className="font-bold text-sm leading-tight">Parent Portal</h2>
              <p className="text-[10px] text-purple-300">DCS International School</p>
            </div>
          </div>
          <button onClick={() => setMobileOpen(false)} className="md:hidden text-purple-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition ${
                  active ? 'bg-purple-700 text-white shadow-lg shadow-purple-900/50' : 'text-purple-200 hover:bg-purple-900/60 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-purple-900 space-y-3">
          <div className="flex items-center justify-between px-3 py-2 bg-purple-900/60 rounded-xl text-xs">
            <span className="text-purple-300">Theme</span>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 rounded-lg bg-purple-800 text-purple-200 hover:text-white"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white font-medium rounded-xl text-xs transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 text-slate-600 dark:text-slate-300">
            <Menu className="w-6 h-6" />
          </button>

          <div className="text-xs font-semibold text-purple-700 dark:text-purple-400 hidden sm:block">
            Welcome, {user?.name || 'Parent'}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="w-8 h-8 rounded-full bg-purple-700 text-white font-bold flex items-center justify-center text-xs">
              {user?.name ? user.name[0].toUpperCase() : 'P'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
