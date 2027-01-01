import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Milk, LogOut, Menu, ShoppingCart, Wallet, Lock, ScrollText } from 'lucide-react';
import { getBrandColors } from '../utils/constants';
import api from '../api/axios';
import VersionTag from './VersionTag';
import { useNotification } from '../context/NotificationContext';
import { FALLBACK_STOCK_ITEMS, ADMIN_NAV_STATIC, SALESMAN_NAV, DISPATCHER_NAV } from './layout/navItems';
import { getInitials } from './layout/getInitials';
import SidebarNav from './layout/SidebarNav';

function Sidebar({ compact = false, setMobileOpen, onLogoutRequest, user }) {
  const { notify } = useNotification();
  const [sidebarBrands, setSidebarBrands] = useState([]);

  useEffect(() => {
    if (['salesman', 'dispatcher', 'accountant'].includes(user?.role)) return;
    api.get('/brands')
      .then(r => setSidebarBrands(r.data.data ?? []))
      .catch(() => notify('Could not load the brand menu.', 'error'));
  }, [user?.role, notify]);

  const stockItems = sidebarBrands.length > 0
    ? sidebarBrands.map((b, i) => ({
        to:    `/dairy/stock/${b.name.toLowerCase()}`,
        dot:   getBrandColors(b.name, i).dot,
        label: b.name,
      }))
    : FALLBACK_STOCK_ITEMS;

  const adminNavTree = ADMIN_NAV_STATIC.map(module => ({
    ...module,
    sections: module.sections.map(section =>
      section.dynamic ? { ...section, items: stockItems } : section
    ),
  }));

  const navTree = user?.role === 'salesman' ? SALESMAN_NAV
                 : user?.role === 'dispatcher' ? DISPATCHER_NAV
                 : user?.role === 'accountant' ? adminNavTree.filter(module => module.moduleLabel !== 'DAIRY')
                 : adminNavTree;
  const showDashboard = !['salesman', 'dispatcher', 'accountant'].includes(user?.role);

  return (
    <div className="flex flex-col h-full ddm-gradient">
      {/* Logo */}
      <div className={`border-b border-white/10 ${compact ? 'px-3 py-4 flex justify-center' : 'px-4 py-5'}`}>
        {compact ? (
          user?.role === 'salesman' ? (
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-white font-bold text-sm">{getInitials(user.salespersonName)}</span>
            </div>
          ) : (
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Milk className="text-white" size={18} />
            </div>
          )
        ) : user?.role === 'salesman' ? (
          /* ── Salesman: name is the headline ── */
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 ring-2 ring-white/30">
              <span className="text-white font-bold text-sm">{getInitials(user.salespersonName)}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-base leading-tight truncate">
                {user.salespersonName ?? 'Salesman'}
              </p>
              <p className="text-emerald-300 text-xs leading-tight truncate">
                {user.businessName ?? 'Vikas Milk Dairy'}
              </p>
            </div>
          </div>
        ) : (
          /* ── Admin: business name is the headline ── */
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center flex-shrink-0">
              <Milk className="text-white" size={18} />
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-tight">{user?.businessName ?? 'Vikas Milk Dairy'}</p>
              <p className="text-emerald-300 text-xs leading-tight">
                {{ superadmin: 'Super Admin', dispatcher: 'Dispatcher', accountant: 'Accountant' }[user?.role] ?? 'Admin'}
              </p>
            </div>
          </div>
        )}
      </div>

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
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center" style={{ animation: 'fadeIn 0.2s ease' }}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 mx-4 w-full max-w-sm" style={{ animation: 'popIn 0.25s ease' }}>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Sign out?</h3>
            <p className="text-slate-500 text-sm mb-6">You'll need your password to access the app again.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 border border-slate-200 text-slate-700 font-medium py-2.5 rounded-xl hover:bg-slate-50 transition text-sm">Cancel</button>
              <button onClick={handleLogout} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl transition text-sm">Sign Out</button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar — salesman has no hamburger (uses bottom nav instead) */}
        <header
          className={`lg:hidden flex items-center gap-3 px-4 py-3 shadow-sm relative z-10 ${
            user?.role === 'salesman' ? 'bg-emerald-50' : 'bg-white border-b border-slate-200'
          }`}
          style={user?.role === 'salesman' ? {
            border: '3px solid #059669',
            boxShadow: '0 4px 12px rgba(5,150,105,0.15)',
          } : undefined}
        >
          {user?.role === 'salesman' ? (
            /* Salesman: full-width identity bar, no hamburger */
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 ring-2 ring-emerald-200">
                <span className="text-white font-bold text-base">{getInitials(user.salespersonName)}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-slate-900 text-lg leading-tight truncate">
                  {user.salespersonName ?? 'Salesman'}
                </p>
                <p className="text-emerald-600/70 text-xs leading-tight truncate">
                  {user.businessName ?? 'Vikas Milk Dairy'}
                </p>
              </div>
              {/* Sign out button — deliberately red, distinct from the green theme */}
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-red-200 text-red-500 shadow-sm active:bg-red-50 active:border-red-300 active:text-red-600 active:scale-95 transition flex-shrink-0"
                title="Sign out"
              >
                <LogOut size={18} strokeWidth={2.5} />
              </button>
            </div>
          ) : (
            <>
              <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition">
                <Menu size={20} />
              </button>
              <div className="flex items-center gap-2">
                <Milk className="text-emerald-600" size={18} />
                <span className="font-bold text-slate-900 text-sm">{user?.businessName ?? 'Vikas Milk Dairy'}</span>
              </div>
            </>
          )}
        </header>

        <main className={`flex-1 min-h-0 bg-slate-100 ${
          user?.role === 'salesman' ? 'overflow-hidden' : 'overflow-y-auto'
        }`}>
          <Outlet />
        </main>

        {/* ── Salesman bottom tab bar (mobile only) — flex sibling of main, ─────
             not position:fixed, so it always occupies real layout height and
             never fights with a page's own internal scroll container. ──────── */}
        {user?.role === 'salesman' && (
          <nav
            className="lg:hidden flex-shrink-0 bg-emerald-50 flex items-stretch relative z-10"
            style={{
              paddingBottom: 'env(safe-area-inset-bottom)',
              border: '3px solid #059669',
              boxShadow: '0 -4px 12px rgba(5,150,105,0.15)',
            }}
          >
            {[
              { to: '/',                        icon: ShoppingCart, label: 'Stock',     end: true },
              { to: '/salesman/balance',         icon: Wallet,       label: 'Balance'           },
              { to: '/salesman/my-statement',    icon: ScrollText,   label: 'Statement'         },
              { to: '/salesman/change-password', icon: Lock,         label: 'Security'          },
            ].map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end || to === '/'}
                className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors"
              >
                {({ isActive }) => (
                  <>
                    <div className={`flex items-center justify-center w-11 h-8 rounded-xl transition-colors ${
                      isActive ? 'bg-emerald-600' : ''
                    }`}>
                      <Icon
                        size={19}
                        strokeWidth={2}
                        className={isActive ? 'text-white' : 'text-emerald-700/40'}
                      />
                    </div>
                    <span className={`text-[10px] font-semibold leading-none ${
                      isActive ? 'text-emerald-700' : 'text-emerald-700/40'
                    }`}>
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
