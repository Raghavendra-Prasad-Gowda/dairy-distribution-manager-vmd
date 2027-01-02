import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';
import api from '../api/axios';
import VersionTag from './VersionTag';
import { useNotification } from '../context/NotificationContext';
import { navTreeFor, LIMITED_ROLES } from './layout/navTree';
import SidebarBrandMark from './layout/SidebarBrandMark';
import SignOutDialog from './layout/SignOutDialog';
import MobileTopbar from './layout/MobileTopbar';
import SalesmanTabBar from './layout/SalesmanTabBar';
import SidebarNav from './layout/SidebarNav';

function Sidebar({ compact = false, setMobileOpen, onLogoutRequest, user }) {
  const { notify } = useNotification();
  const [sidebarBrands, setSidebarBrands] = useState([]);

  useEffect(() => {
    if (LIMITED_ROLES.includes(user?.role)) return;
    api.get('/brands')
      .then(r => setSidebarBrands(r.data.data ?? []))
      .catch(() => notify('Could not load the brand menu.', 'error'));
  }, [user?.role, notify]);

  const navTree = navTreeFor(user?.role, sidebarBrands);
  const showDashboard = !LIMITED_ROLES.includes(user?.role);

  return (
    <div className="flex flex-col h-full ddm-gradient">
      <SidebarBrandMark compact={compact} user={user} />

      {/* Navigation */}
      <SidebarNav
        showDashboard={showDashboard}
        compact={compact}
        setMobileOpen={setMobileOpen}
        user={user}
        navTree={navTree}
      />

      {/* Sign Out */}
      <div className="border-t border-white/10 py-3 space-y-1 px-2">
        <button
          onClick={onLogoutRequest}
          title="Sign Out"
          className={`w-full flex items-center rounded-lg text-emerald-300 hover:bg-white/10 hover:text-white transition-all ${
            compact ? 'justify-center p-3' : 'gap-3 px-3 py-2'
          }`}
        >
          <LogOut size={16} />
          {!compact && <span className="text-sm font-medium">Sign Out</span>}
        </button>
        {!compact && <VersionTag className="px-3 pt-1 text-emerald-400/70" />}
      </div>
    </div>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    // fixed inset-0 (not h-screen) pins the whole app shell exactly to the
    // viewport, independent of document/body scroll height or mobile
    // rubber-band bounce — this is what keeps the topbar + bottom nav from
    // drifting when the page's internal content scrolls.
    <div className="fixed inset-0 flex bg-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 flex-shrink-0">
        <Sidebar compact={false} onLogoutRequest={() => setShowLogoutConfirm(true)} user={user} />
      </aside>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile slide-out drawer */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col lg:hidden transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar compact={false} setMobileOpen={setMobileOpen} onLogoutRequest={() => { setMobileOpen(false); setShowLogoutConfirm(true); }} user={user} />
      </aside>

      {/* Sign out confirmation */}
      {showLogoutConfirm && <SignOutDialog onCancel={() => setShowLogoutConfirm(false)} onConfirm={handleLogout} />}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <MobileTopbar user={user} onOpenMenu={() => setMobileOpen(true)} onSignOut={() => setShowLogoutConfirm(true)} />

        <main className={`flex-1 min-h-0 bg-slate-100 ${
          user?.role === 'salesman' ? 'overflow-hidden' : 'overflow-y-auto'
        }`}>
          <Outlet />
        </main>

        {user?.role === 'salesman' && <SalesmanTabBar />}
      </div>
    </div>
  );
}
