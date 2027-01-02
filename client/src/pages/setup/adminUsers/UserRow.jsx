import { ROLE_BADGE, ROLE_LABEL } from './constants';
import { Lock } from 'lucide-react';
import UserActions from './UserActions';

const PILL = 'inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full';

function mfaState(u) {
  if (u.mfaEnabled) return { cls: 'bg-emerald-100 text-emerald-700', label: 'On' };
  if (u.mfaRequired) return { cls: 'bg-amber-100 text-amber-700', label: 'Required' };
  return { cls: 'bg-slate-100 text-slate-500', label: 'Off' };
}

function MfaBadge({ u }) {
  if (u.role === 'dispatcher') return <span className="text-slate-300 text-xs">—</span>;
  const { cls, label } = mfaState(u);
  return <span className={`${PILL} ${cls}`}>{label}</span>;
}

function StatusBadges({ u }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`${PILL} ${u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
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
  );
}

export default function UserRow({ u, idx, ...actionProps }) {
  return (
    <tr className={`border-b border-slate-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}`}>
      <td className="px-4 py-3 text-center font-medium text-slate-800">{u.username}</td>
      <td className="px-4 py-3 text-center">
        <span className={`${PILL} ${ROLE_BADGE[u.role] ?? 'bg-slate-100 text-slate-600'}`}>
          {ROLE_LABEL[u.role] ?? u.role}
        </span>
      </td>
      <td className="px-4 py-3 text-center"><StatusBadges u={u} /></td>
      <td className="px-4 py-3 text-center"><MfaBadge u={u} /></td>
      <td className="px-4 py-3 text-center"><UserActions u={u} {...actionProps} /></td>
    </tr>
  );
}
