import { getBrandColors } from '../../../utils/constants';
import { Pencil, Droplet, Eye, EyeOff, Archive } from 'lucide-react';

const perLitre = b => `₹${Number(b.depositPerLitre).toFixed(2)}/L`;

// The admin's deposit button on a live brand; elsewhere a read-only badge when a deposit is set.
function DepositControl({ b, editable, setDepositBrand }) {
  if (editable) {
    return (
      <button
        type="button"
        onClick={() => setDepositBrand(b)}
        className={`flex items-center justify-center gap-1 min-w-[6.5rem] text-xs font-bold rounded-full border px-2.5 py-1 whitespace-nowrap transition ${
          b.depositEnabled
            ? 'text-teal-700 bg-teal-50 border-teal-200 hover:bg-teal-100'
            : 'text-slate-500 border-slate-200 hover:text-teal-700 hover:bg-teal-50'
        }`}
        title="Deposit settings"
      >
        <Droplet size={12} />
        {b.depositEnabled ? perLitre(b) : 'Set deposit'}
      </button>
    );
  }
  if (!b.depositEnabled) return null;
  return (
    <span className="flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-full px-2 py-0.5 whitespace-nowrap">
      <Droplet size={10} />
      {perLitre(b)}
    </span>
  );
}

function SuperAdminActions({ b, disabled, setConfirmToggle, setConfirmArchive }) {
  const Icon = disabled ? Eye : EyeOff;
  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmToggle(b)}
        className={`p-1.5 rounded-lg transition ${
          disabled
            ? 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
            : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
        }`}
        title={disabled ? 'Enable brand' : 'Disable brand'}
      >
        <Icon size={13} />
      </button>
      <button
        type="button"
        onClick={() => setConfirmArchive(b)}
        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition"
        title="Archive brand"
      >
        <Archive size={13} />
      </button>
    </>
  );
}

export default function BrandRow({
  b,
  index,
  isSuperAdmin,
  openEdit,
  isAdmin,
  setDepositBrand,
  setConfirmToggle,
  setConfirmArchive,
}) {
  const colors = getBrandColors(b.name, index);
  const disabled = b.isActive === false;
  return (
    <li className={`flex items-center gap-3 px-5 py-3 ${disabled ? 'opacity-50' : ''}`}>
      <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors.dot}`} />
      <span className={`flex-1 text-sm font-medium ${disabled ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
        {b.name}
      </span>
      {disabled && (
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
          Disabled
        </span>
      )}
      {isSuperAdmin && !disabled && (
        <button
          type="button"
          onClick={() => openEdit(b)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          title="Rename brand"
        >
          <Pencil size={13} />
        </button>
      )}
      <DepositControl b={b} editable={isAdmin && !disabled} setDepositBrand={setDepositBrand} />
      {isSuperAdmin && (
        <SuperAdminActions b={b} disabled={disabled} setConfirmToggle={setConfirmToggle} setConfirmArchive={setConfirmArchive} />
      )}
    </li>
  );
}
