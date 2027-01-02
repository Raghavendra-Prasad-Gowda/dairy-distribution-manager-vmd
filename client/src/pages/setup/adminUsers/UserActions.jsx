import { LockOpen, ShieldOff, ShieldCheck, UserX, UserCheck, Edit2, Trash2 } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

const ICON_BUTTON = 'p-1.5 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed';

// Unlock — only shown once locked (5 wrong passwords or 5 wrong MFA codes)
function UnlockButton({ u, handleUnlock, unlockingId }) {
  const busy = unlockingId === u.id;
  return (
    <button
      onClick={() => handleUnlock(u)}
      disabled={busy}
      title={`Unlock ${u.username}`}
      className={`${ICON_BUTTON} text-red-600 hover:text-emerald-600 hover:bg-emerald-50`}
    >
      {busy ? <TumblerSpinner size={14} /> : <LockOpen size={14} />}
    </button>
  );
}

// Require/lift MFA on someone else's account — never your own (use the MFA tab), never a dispatcher (not eligible)
function MfaButton({ u, confirmSetMfaRequired, me, mfaTogglingId, mfaRequiring }) {
  const toggling = mfaTogglingId === u.id;
  const Icon = u.mfaRequired ? ShieldOff : ShieldCheck;
  return (
    <button
      onClick={() => confirmSetMfaRequired(u)}
      disabled={u.id === me?.adminUserId || toggling}
      title={u.mfaRequired ? `Stop requiring MFA for ${u.username}` : `Require MFA for ${u.username}`}
      className={`${ICON_BUTTON} ${
        u.mfaRequired
          ? 'text-amber-600 hover:text-slate-500 hover:bg-slate-50'
          : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
      }`}
    >
      {toggling && mfaRequiring ? <TumblerSpinner size={14} /> : <Icon size={14} />}
    </button>
  );
}

// Enable / disable — confirmed, since disabling revokes login immediately
function ActiveButton({ u, confirmToggleActive, me, togglingId, toggling }) {
  const busy = togglingId === u.id;
  const Icon = u.isActive ? UserX : UserCheck;
  return (
    <button
      onClick={() => confirmToggleActive(u)}
      disabled={u.id === me?.adminUserId || busy}
      title={u.isActive ? `Disable ${u.username}` : `Enable ${u.username}`}
      className={`${ICON_BUTTON} ${
        u.isActive
          ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
          : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
      }`}
    >
      {busy && toggling ? <TumblerSpinner size={14} /> : <Icon size={14} />}
    </button>
  );
}

export default function UserActions(props) {
  const { u, me, openEdit, setDeleteTarget } = props;
  return (
    <div className="flex items-center justify-center gap-2">
      {u.lockedAt && <UnlockButton {...props} />}
      {/* The spacer keeps the other icons in line with the rows that have the MFA button */}
      {u.role === 'dispatcher'
        ? <span aria-hidden="true" className="w-[26px]" />
        : <MfaButton {...props} />}
      <ActiveButton {...props} />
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
  );
}
