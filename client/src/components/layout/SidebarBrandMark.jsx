import { Milk } from 'lucide-react';
import { getInitials } from './getInitials';

const ROLE_NAMES = { superadmin: 'Super Admin', dispatcher: 'Dispatcher', accountant: 'Accountant' };

function CompactMark({ user }) {
  if (user?.role === 'salesman') {
    return (
      <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
        <span className="text-white font-bold text-sm">{getInitials(user.salespersonName)}</span>
      </div>
    );
  }
  return (
    <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center">
      <Milk className="text-white" size={18} />
    </div>
  );
}

/* Salesman: name is the headline */
function SalesmanMark({ user }) {
  return (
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
  );
}

/* Admin: business name is the headline */
function AdminMark({ user }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center flex-shrink-0">
        <Milk className="text-white" size={18} />
      </div>
      <div>
        <p className="text-white font-bold text-sm leading-tight">{user?.businessName ?? 'Vikas Milk Dairy'}</p>
        <p className="text-emerald-300 text-xs leading-tight">{ROLE_NAMES[user?.role] ?? 'Admin'}</p>
      </div>
    </div>
  );
}

export default function SidebarBrandMark({ compact, user }) {
  const Full = user?.role === 'salesman' ? SalesmanMark : AdminMark;
  return (
    <div className={`border-b border-white/10 ${compact ? 'px-3 py-4 flex justify-center' : 'px-4 py-5'}`}>
      {compact ? <CompactMark user={user} /> : <Full user={user} />}
    </div>
  );
}
