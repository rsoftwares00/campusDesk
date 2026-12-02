import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  PackageSearch,
  ClipboardList,
  Users,
  MessageSquare,
  ShieldCheck,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  ChevronsRight,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo.jsx';
import NotificationDrawer from '../components/NotificationDrawer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { getInitials, isSafeUrl } from '../utils/formatters.js';

function SidebarPanel({
  navItems,
  user,
  roleLabel,
  onCloseMobile,
  onLogout,
  onNavigateSettings,
}) {
  return (
    <div className="flex flex-col h-full px-5 py-7 bg-[#191919] text-white">
      <div className="px-2 mb-8 flex items-center justify-between">
        <BrandLogo variant="light" />
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#A3A3A3] hover:text-white hover:bg-[#262626]"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5" aria-label="Primary Navigation">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#299D91] text-white shadow-sm'
                  : 'text-[#A3A3A3] hover:text-white hover:bg-[#262626]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="pt-5 space-y-4 border-t border-[#2A2A2A]">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-[#262626] hover:bg-[#323232] text-[#D1D5DB] hover:text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>

        <button
          type="button"
          onClick={onNavigateSettings}
          className="w-full flex items-center gap-3 px-1 py-1 text-left group cursor-pointer"
        >
          {user?.avatar?.url && isSafeUrl(user.avatar.url) ? (
            <img
              src={user.avatar.url}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-[#333333] shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#299D91] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate group-hover:text-[#299D91] transition-colors">
              {user?.name}
            </p>
            <p className="text-xs text-[#9E9E9E] truncate">{roleLabel}</p>
          </div>
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { unreadCount, toast, dismissToast } = useNotifications();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const isPrivileged = user?.role === 'admin' || user?.role === 'staff';
  const firstName = user?.name?.split(' ')[0] || 'Member';

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
    { to: '/lost-found', label: 'Lost & Found', icon: PackageSearch },
    { to: '/complaints', label: 'Complaints', icon: ClipboardList },
    { to: '/volunteers', label: 'Volunteers', icon: Users },
    { to: '/messages', label: 'Messages', icon: MessageSquare },
    ...(isPrivileged
      ? [{ to: '/admin', label: 'Operations Table', icon: ShieldCheck }]
      : []),
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    navigate(`/lost-found?q=${encodeURIComponent(q)}`);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'staff'
      ? 'Campus Staff'
      : 'Student';

  const handleNavigateSettings = () => {
    setMobileMenuOpen(false);
    navigate('/settings');
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#191919] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        <SidebarPanel
          navItems={navItems}
          user={user}
          roleLabel={roleLabel}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onLogout={handleLogout}
          onNavigateSettings={handleNavigateSettings}
        />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="w-[260px] h-full shadow-2xl">
            <SidebarPanel
              navItems={navItems}
              user={user}
              roleLabel={roleLabel}
              onCloseMobile={() => setMobileMenuOpen(false)}
              onLogout={handleLogout}
              onNavigateSettings={handleNavigateSettings}
            />
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#F4F5F7]/95 backdrop-blur-sm border-b border-[#E5E7EB] px-4 sm:px-7 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white border border-[#E5E7EB] text-[#191919] hover:bg-[#F9FAFB]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-[#191919] truncate">
                Hello {firstName}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[#878787] whitespace-nowrap">
                <ChevronsRight className="w-3.5 h-3.5" aria-hidden="true" />
                {todayFormatted}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="relative p-2.5 rounded-xl bg-white border border-[#E8EAEE] text-[#475467] hover:text-[#191919] hover:border-[#D0D5DD] transition-colors cursor-pointer"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#299D91] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <form onSubmit={handleSearchSubmit} className="hidden sm:block relative w-56 md:w-72">
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search lost items..."
                className="w-full bg-white border border-[#E8EAEE] rounded-xl pl-3.5 pr-9 py-2 text-xs sm:text-sm text-[#191919] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#299D91] transition-colors"
              />
              <button
                type="submit"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667085] hover:text-[#299D91]"
                aria-label="Search campus items"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* Live Socket Notification Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#191919] text-white rounded-xl shadow-xl border border-[#2F2F2F] p-4 flex items-start gap-3">
          <Bell className="w-4 h-4 text-[#299D91] mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white">{toast.title}</p>
            <p className="text-xs text-[#D0D5DD] mt-0.5 leading-relaxed">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={dismissToast}
            className="text-[#98A2B3] hover:text-white p-0.5"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
