import { LogOut, Menu, Milk } from 'lucide-react';
import { getInitials } from './getInitials';

/* Salesman: full-width identity bar, no hamburger (the bottom tab bar navigates) */
function SalesmanTopbar({ user, onSignOut }) {
  return (
    <header
      className="lg:hidden flex items-center gap-3 px-4 py-3 shadow-sm relative z-10 bg-emerald-50"
      style={{ border: '3px solid #059669', boxShadow: '0 4px 12px rgba(5,150,105,0.15)' }}
    >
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
          onClick={onSignOut}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-red-200 text-red-500 shadow-sm active:bg-red-50 active:border-red-300 active:text-red-600 active:scale-95 transition flex-shrink-0"
          title="Sign out"
        >
          <LogOut size={18} strokeWidth={2.5} />
        </button>
      </div>
    </header>
  );
}

export default function MobileTopbar({ user, onOpenMenu, onSignOut }) {
  if (user?.role === 'salesman') return <SalesmanTopbar user={user} onSignOut={onSignOut} />;
  return (
    <header className="lg:hidden flex items-center gap-3 px-4 py-3 shadow-sm relative z-10 bg-white border-b border-slate-200">
      <button onClick={onOpenMenu} aria-label="Open menu" className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition">
        <Menu size={20} />
      </button>
      <div className="flex items-center gap-2">
        <Milk className="text-emerald-600" size={18} />
        <span className="font-bold text-slate-900 text-sm">{user?.businessName ?? 'Vikas Milk Dairy'}</span>
      </div>
    </header>
  );
}
