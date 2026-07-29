import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  ReceiptText,
  Wallet,
  Layers,
  Clock,
  BarChart3,
  Sparkles,
  Activity,
  Bell,
  Calendar,
  UserCog,
  ShieldCheck,
  Database,
  Settings as SettingsIcon,
  LifeBuoy,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import logo from '../logo.jpeg';
import SupportModal from './SupportModal';
import NotificationBell from './NotificationBell';
import { useTheme } from '../context/ThemeContext';

const mainNavItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Students', to: '/students', icon: Users },
  { label: 'Parent Portal Accounts', to: '/parents', icon: Users },
  { label: 'Employees', to: '/employees', icon: UserCheck },
  { label: 'Fee Management', to: '/fees', icon: ReceiptText },
  { label: 'Salary Management', to: '/salary', icon: Wallet },
  { label: 'Fee Structure', to: '/fee-structures', icon: Layers },
  { label: 'Pending Payments', to: '/pending-payments', icon: Clock },
  { label: 'Advanced Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'AI Financial Insights', to: '/ai-insights', icon: Sparkles },
  { label: 'Activity Timeline', to: '/activities', icon: Activity },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Academic Years', to: '/academic-years', icon: Calendar },
  { label: 'User Management', to: '/users', icon: UserCog },
  { label: 'Audit Logs', to: '/audit-logs', icon: ShieldCheck },
  { label: 'Backup & Restore', to: '/backup-restore', icon: Database },
  { label: 'Settings', to: '/settings', icon: SettingsIcon }
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans relative overflow-x-hidden transition-colors">
      <div className="mx-auto flex min-h-screen w-full">
        {/* Sidebar Overlay for Mobile */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[30] lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 py-6 px-3 z-[40] flex flex-col fixed inset-y-0 left-0 transform transition-all duration-300 lg:translate-x-0 ${
            isMobileMenuOpen ? 'translate-x-0 w-[280px]' : '-translate-x-full lg:translate-x-0'
          } ${isCollapsed ? 'lg:w-[80px]' : 'lg:w-[280px]'}`}
        >
          {/* Header / Logo */}
          <div className="mb-6 flex items-center justify-between px-3">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 shrink-0">
                <img src={logo} alt="School Logo" className="h-10 w-10 object-contain" />
              </div>
              {!isCollapsed && (
                <div className="overflow-hidden">
                  <h1 className="text-xs font-black text-purple-700 dark:text-purple-400 uppercase tracking-widest truncate">SFMS System</h1>
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 truncate">Financial Suite</p>
                </div>
              )}
            </div>

            {/* Collapse toggle on desktop */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 flex-1 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200">
            {mainNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-bold transition-all active:scale-[0.98] ${
                    isActive || (item.to === '/fees' && location.pathname.startsWith('/fees')) || (item.to === '/salary' && location.pathname.startsWith('/salary'))
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-200 dark:shadow-purple-950'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-purple-600 dark:hover:text-purple-400'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`
                }
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon size={18} className="shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            ))}
          </nav>

          {/* Bottom Actions: Support & Logout */}
          <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <button
              onClick={() => {
                setIsSupportOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-all active:scale-[0.98] ${
                isCollapsed ? 'justify-center px-0' : ''
              }`}
              title={isCollapsed ? 'Support' : undefined}
            >
              <LifeBuoy size={18} className="shrink-0" />
              {!isCollapsed && <span className="truncate">Support</span>}
            </button>

            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogout();
              }}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all active:scale-[0.98] ${
                isCollapsed ? 'justify-center px-0' : ''
              }`}
              title={isCollapsed ? 'Logout' : undefined}
            >
              <LogOut size={18} className="shrink-0" />
              {!isCollapsed && <span className="truncate">Logout</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main
          className={`flex w-full min-h-screen flex-col transition-all duration-300 ${
            isCollapsed ? 'lg:pl-[80px]' : 'lg:pl-[280px]'
          }`}
        >
          {/* Sticky Header */}
          <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 md:px-8 py-3.5 border-b border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="p-2 -ml-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg lg:hidden"
                >
                  <Menu size={22} />
                </button>
                <div className="h-6 w-1 bg-purple-600 rounded-full hidden sm:block" />
                <h2 className="text-sm md:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                  School Financial Management System
                </h2>
              </div>

              {/* Header Right Actions */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Toggle Light/Dark Theme"
                >
                  {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
                </button>

                <NotificationBell />

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className={`flex items-center gap-2.5 rounded-full border border-slate-200 bg-white pl-2 sm:pl-3 pr-2 py-1 text-xs font-semibold text-slate-900 transition-all ${
                      showUserMenu ? 'ring-2 ring-purple-100 border-purple-200' : 'hover:border-purple-200'
                    }`}
                  >
                    <div className="h-7 w-7 rounded-full bg-purple-600 flex items-center justify-center text-xs font-black text-white shadow-sm">
                      {user?.username?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <span className="text-slate-700 hidden sm:block font-bold">{user?.username || 'Admin'}</span>
                    <ChevronDown size={14} className={`text-slate-400 ${showUserMenu ? 'rotate-180' : ''}`} />
                  </button>

                  {showUserMenu && (
                    <>
                      <div className="fixed inset-0 z-[19]" onClick={() => setShowUserMenu(false)} />
                      <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-20 space-y-1 animate-fadeIn">
                        <div className="px-3 py-2 border-b border-slate-100">
                          <p className="text-xs font-bold text-slate-900">{user?.username || 'Administrator'}</p>
                          <p className="text-[11px] font-semibold text-purple-600">{user?.email || 'admin@school.com'}</p>
                        </div>
                        <button
                          onClick={() => {
                            setShowUserMenu(false);
                            navigate('/settings');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 rounded-xl hover:bg-slate-50 transition-all"
                        >
                          <SettingsIcon size={14} />
                          Account Settings
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 rounded-xl hover:bg-rose-50 transition-all"
                        >
                          <LogOut size={14} />
                          Logout Session
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Page Outlet */}
          <section className="flex-1 px-4 py-6 md:px-8 md:py-8 lg:px-10 lg:py-10 max-w-7xl w-full mx-auto">
            <Outlet />
          </section>
        </main>
      </div>

      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </div>
  );
}