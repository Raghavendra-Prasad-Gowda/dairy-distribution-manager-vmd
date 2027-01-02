import { Search, X } from 'lucide-react';
import BrandedLoader from '../../../components/ui/BrandedLoader';
import UsersTable from './UsersTable';

export default function UsersTab({ userList, toggleActive, requireMfa, activeTab, handleUnlock, unlockingId, me, openEdit, setDeleteTarget }) {
  const { search, setSearch, loading, filtered } = userList;
  const { confirmToggleActive, togglingId, toggling } = toggleActive;
  const { confirmSetMfaRequired, mfaTogglingId, mfaRequiring } = requireMfa;
  return (
    activeTab === 'users' && (
      <>
        {/* Search — never scrolls away */}
        <div className="relative flex-shrink-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by username or role…"
            className="w-full pl-9 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* User list */}
        {loading ? (
          <BrandedLoader />
        ) : (
          <div className="table-pin min-h-0 overflow-auto overscroll-contain bg-white rounded-xl border border-slate-200 shadow-sm">
            {filtered.length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-10">No admin users found</p>
            ) : (
              <UsersTable
                filtered={filtered}
                handleUnlock={handleUnlock}
                unlockingId={unlockingId}
                confirmSetMfaRequired={confirmSetMfaRequired}
                me={me}
                mfaTogglingId={mfaTogglingId}
                mfaRequiring={mfaRequiring}
                confirmToggleActive={confirmToggleActive}
                togglingId={togglingId}
                toggling={toggling}
                openEdit={openEdit}
                setDeleteTarget={setDeleteTarget}
              />
            )}
          </div>
        )}
      </>
    )
  );
}
