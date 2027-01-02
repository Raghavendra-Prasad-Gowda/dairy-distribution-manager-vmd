import { NavLink } from 'react-router-dom';
import { ShoppingCart, Wallet, Lock, ScrollText } from 'lucide-react';

const TABS = [
  { to: '/',                         icon: ShoppingCart, label: 'Stock',     end: true },
  { to: '/salesman/balance',         icon: Wallet,       label: 'Balance'   },
  { to: '/salesman/my-statement',    icon: ScrollText,   label: 'Statement' },
  { to: '/salesman/change-password', icon: Lock,         label: 'Security'  },
];

function TabContent({ icon: Icon, label, isActive }) {
  return (
    <>
      <div className={`flex items-center justify-center w-11 h-8 rounded-xl transition-colors ${isActive ? 'bg-emerald-600' : ''}`}>
        <Icon size={19} strokeWidth={2} className={isActive ? 'text-white' : 'text-emerald-700/40'} />
      </div>
      <span className={`text-[10px] font-semibold leading-none ${isActive ? 'text-emerald-700' : 'text-emerald-700/40'}`}>
        {label}
      </span>
    </>
  );
}

/* Salesman bottom tab bar (mobile only) — a flex sibling of main, not position:fixed, so it always occupies
   real layout height and never fights with a page's own internal scroll container. */
export default function SalesmanTabBar() {
  return (
    <nav
      className="lg:hidden flex-shrink-0 bg-emerald-50 flex items-stretch relative z-10"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        border: '3px solid #059669',
        boxShadow: '0 -4px 12px rgba(5,150,105,0.15)',
      }}
    >
      {TABS.map(({ to, icon, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end || to === '/'}
          className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors"
        >
          {({ isActive }) => <TabContent icon={icon} label={label} isActive={isActive} />}
        </NavLink>
      ))}
    </nav>
  );
}
