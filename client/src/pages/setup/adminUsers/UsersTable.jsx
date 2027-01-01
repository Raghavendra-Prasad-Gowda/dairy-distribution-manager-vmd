import { ROLE_BADGE, ROLE_LABEL } from './constants';
import { Lock, LockOpen, ShieldOff, ShieldCheck, UserX, UserCheck, Edit2, Trash2 } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function UsersTable({
  filtered,
  handleUnlock,
  unlockingId,
  confirmSetMfaRequired,
  me,
  mfaTogglingId,
  mfaRequiring,
  confirmToggleActive,
  togglingId,
  toggling,
  openEdit,
  setDeleteTarget,
}) {
  return (
    <table className="min-w-full text-sm">
      <thead className="bg-emerald-700 sticky top-0 z-10">
        <tr>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Username</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Role</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Status</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">MFA</th>
          <th className="px-4 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Actions</th>
        </tr>
      </thead>
      <tbody>
        {filtered.map((u, idx) => (
          <tr key={u.id} className={`border-b border-slate-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}`}>
            <td className="px-4 py-3 text-center font-medium text-slate-800">{u.username}</td>
            <td className="px-4 py-3 text-center">
              <span className={`inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full ${ROLE_BADGE[u.role] ?? 'bg-slate-100 text-slate-600'}`}>
                {ROLE_LABEL[u.role] ?? u.role}
              </span>
            </td>
            <td className="px-4 py-3 text-center">
              <div className="flex flex-col items-center gap-1">
                <span className={`inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                  {u.isActive ? 'Active' : 'Inactive'}
                </span>
                {u.lockedAt && (
                  <span
                    title={`Locked — too many wrong ${u.lockedReason === 'mfa' ? 'MFA codes' : 'passwords'}. Auto-unlocks after 30 min, or unlock it now below.`}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-600"
                  >
                    <Lock size={10} /> Locked
                  </span>
                )}
              </div>
            </td>
            <td className="px-4 py-3 text-center">
              {u.role === 'dispatcher' ? (
                <span className="text-slate-300 text-xs">—</span>
              ) : (
                <span className={`inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  u.mfaEnabled ? 'bg-emerald-100 text-emerald-700'
                  : u.mfaRequired ? 'bg-amber-100 text-amber-700'
                  : 'bg-slate-100 text-slate-500'
                }`}>
                  {u.mfaEnabled ? 'On' : u.mfaRequired ? 'Required' : 'Off'}
                </span>
              )}
            </td>
            <td className="px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-2">
                {/* Unlock — only shown once locked (5 wrong passwords or 5 wrong MFA codes) */}
                {u.lockedAt && (
                  <button
                    onClick={() => handleUnlock(u)}
                    disabled={unlockingId === u.id}
                    title={`Unlock ${u.username}`}
                    className="p-1.5 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed text-red-600 hover:text-emerald-600 hover:bg-emerald-50"
                  >
                    {unlockingId === u.id ? <TumblerSpinner size={14} /> : <LockOpen size={14} />}
                  </button>
                )}
                {/* Require/lift MFA on someone else's account — never your own (use the MFA tab), never a dispatcher (not eligible) */}
                {u.role !== 'dispatcher' && (
                  <button
                    onClick={() => confirmSetMfaRequired(u)}
                    disabled={u.id === me?.adminUserId || mfaTogglingId === u.id}
                    title={u.mfaRequired ? `Stop requiring MFA for ${u.username}` : `Require MFA for ${u.username}`}
                    className={`p-1.5 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed ${
                      u.mfaRequired
                        ? 'text-amber-600 hover:text-slate-500 hover:bg-slate-50'
                        : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                    }`}
                  >
                    {mfaTogglingId === u.id && mfaRequiring
                      ? <TumblerSpinner size={14} />
                      : u.mfaRequired
                      ? <ShieldOff size={14} />
                      : <ShieldCheck size={14} />
                    }
                  </button>
                )}
                {/* Keeps the other icons in line with the rows that have the MFA button */}
                {u.role === 'dispatcher' && <span aria-hidden="true" className="w-[26px]" />}
                {/* Enable / disable — confirmed, since disabling revokes login immediately */}
                <button
                  onClick={() => confirmToggleActive(u)}
                  disabled={u.id === me?.adminUserId || togglingId === u.id}
                  title={u.isActive ? `Disable ${u.username}` : `Enable ${u.username}`}
                  className={`p-1.5 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed ${
                    u.isActive
                      ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                      : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                  }`}
                >
                  {togglingId === u.id && toggling
                    ? <TumblerSpinner size={14} />
                    : u.isActive
                    ? <UserX size={14} />
                    : <UserCheck size={14} />
                  }
                </button>
                <button
                  onClick={() => openEdit(u)}
                  title="Edit user"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => setDeleteTarget(u)}
                  disabled={u.id === me?.adminUserId}
                  title="Delete user"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
