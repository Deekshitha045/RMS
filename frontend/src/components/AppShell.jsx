import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ReceiptText, Wallet, Settings as SettingsIcon, LogOut, ChevronDown, LifeBuoy, Menu, X } from 'lucide-react';
import logo from '../logo.jpeg';
import SupportModal from './SupportModal';

const navItems = [
  { label: 'Fees', to: '/fees', icon: ReceiptText },
  { label: 'Salary', to: '/salary', icon: Wallet },
  { label: 'Settings', to: '/settings', icon: SettingsIcon }
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans relative overflow-x-hidden">
      <div className="mx-auto flex min-h-screen w-full">
        {/* Sidebar Overlay for Mobile */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[30] lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        <aside className={`bg-white border-r border-slate-200 px-6 py-10 z-[40] flex flex-col fixed inset-y-0 left-0 w-[280px] transform transition-transform duration-300 lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="mb-10 flex flex-col items-center">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100">
              <img src={logo} alt="School Logo" className="h-16 object-contain" />
            </div>
          </div>

          <nav className="space-y-1 flex-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-5 py-4 text-[13px] font-semibold transition-all active:scale-[0.98] ${isActive
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-purple-600'
                  }`
                }
              >
                <item.icon size={20} />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100 space-y-2">
            <button
              onClick={() => {
                setIsSupportOpen(true);
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 rounded-xl px-5 py-4 text-[13px] font-semibold text-blue-600 hover:bg-blue-50 transition-all active:scale-[0.98]"
            >
              <LifeBuoy size={20} />
              Support
            </button>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center gap-3 rounded-xl px-5 py-4 text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition-all active:scale-[0.98]"
            >
              <LogOut size={20} />
              Logout Session
            </button>
          </div>
        </aside>

        <main className="flex w-full min-h-screen flex-col lg:pl-[280px]">
          <header className="sticky top-0 z-20 bg-white px-4 md:px-8 py-4 border-b border-slate-200 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="p-2 -ml-2 text-slate-500 hover:bg-slate-50 rounded-lg lg:hidden"
                >
                  <Menu size={24} />
                </button>
                <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2 md:gap-3">
                  <div className="h-6 w-1 bg-purple-600 rounded-full hidden sm:block" />
                  <span className="truncate max-w-[120px] xs:max-w-[160px] sm:max-w-none text-sm sm:text-base md:text-lg">School Receipt Management System</span>
                </h2>
              </div>
              
              <div className="relative">
                <button 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className={`flex items-center gap-2 md:gap-3 rounded-full border border-slate-200 bg-white pl-2 sm:pl-4 pr-2 sm:pr-3 py-1.5 text-[13px] font-semibold text-slate-900 transition-all ${showUserMenu ? 'ring-2 ring-purple-100 border-purple-200' : 'hover:border-purple-200'}`}
                >
                  <span className="text-slate-500 hidden sm:block">{user?.username}</span>
                  <div className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-black text-white">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <ChevronDown size={14} className={showUserMenu ? 'rotate-180' : ''} />
                </button>

                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-[19]" onClick={() => setShowUserMenu(false)} />
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-20">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-semibold text-rose-600 rounded-xl hover:bg-rose-50 transition-all"
                      >
                        <LogOut size={14} />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          <section className="flex-1 px-4 py-8 md:px-8 md:py-10 lg:px-12 lg:py-12 max-w-7xl w-full mx-auto">
            <Outlet />
          </section>
        </main>
      </div>

      <SupportModal 
        isOpen={isSupportOpen} 
        onClose={() => setIsSupportOpen(false)} 
      />
    </div>
  );
}