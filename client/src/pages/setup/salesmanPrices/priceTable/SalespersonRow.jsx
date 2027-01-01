import { formatDateShort } from '../../../../utils/dateUtils';
import { Edit2 } from 'lucide-react';
import TogglePill from '../TogglePill';

export default function SalespersonRow({
  p,
  isToggleDirty,
  hasPrice,
  fmt,
  openPriceEdit,
  handleToggle,
}) {
  return (
    <tr
      key={p.productId}
      className={`transition-colors ${
        !p.isEnabled
          ? 'bg-slate-50/60 opacity-70'
          : isToggleDirty
          ? 'bg-emerald-50/40'
          : 'hover:bg-slate-50'
      }`}
    >
      <td className="px-6 py-3.5 align-middle">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-sm font-semibold ${p.isEnabled ? 'text-slate-800' : 'text-slate-400'}`}>
            {p.productName}
          </span>
          {!hasPrice && p.isEnabled && (
            <span className="badge-amber text-[10px]">No price</span>
          )}
          {!p.salespersonEnabled && p.isEnabled && (
            <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-semibold" title="Globally disabled but enabled as exception for this salesperson">Exception</span>
          )}
          {!p.salespersonEnabled && !p.isEnabled && (
            <span className="text-[10px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-semibold">Global off</span>
          )}
          {isToggleDirty && (
            <span className="text-[10px] text-amber-600 font-bold">unsaved</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        <span className="text-xs text-slate-400">{fmt(p.dairyCostPrice)}</span>
      </td>
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        <span className="text-xs text-slate-400">{fmt(p.dairySellingPrice)}</span>
      </td>
      <td className="px-6 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        {hasPrice
          ? <span className="text-sm font-semibold text-slate-800">₹{Number(p.sellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
          : <span className="text-amber-600 font-semibold text-xs">Not set</span>
        }
      </td>
      <td className="px-4 py-3.5 text-center align-middle whitespace-nowrap">
        {p.effectiveFrom
          ? <span className="text-xs font-semibold text-amber-600 tabular-nums">{formatDateShort(p.effectiveFrom)}</span>
          : <span className="text-xs text-slate-300">—</span>}
      </td>
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        {p.sellingPrice != null ? (
          <span className="text-sm font-bold text-emerald-700">₹{Number(p.sellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
        ) : (
          <span className="text-xs text-slate-400 font-semibold">from global</span>
        )}
      </td>
      <td className="px-4 py-3.5 text-right align-middle whitespace-nowrap tabular-nums">
        {p.upcomingSellingPrice != null
          ? <span className="text-sm font-semibold text-amber-700">₹{Number(p.upcomingSellingPrice).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
          : <span className="text-xs text-slate-300">—</span>}
      </td>
      <td className="px-4 py-3.5 text-center align-middle whitespace-nowrap">
        {p.upcomingEffectiveFrom
          ? <span className="text-xs font-semibold text-amber-700 tabular-nums">{formatDateShort(p.upcomingEffectiveFrom)}</span>
          : <span className="text-xs text-slate-300">—</span>}
      </td>
      <td className="px-4 py-3.5 text-center align-middle">
        <button
          onClick={() => openPriceEdit(p)}
          className="text-emerald-600 hover:text-emerald-800 transition-colors p-1.5 rounded-lg hover:bg-emerald-50"
          title="Edit price"
        >
          <Edit2 className="w-4 h-4" />
        </button>
      </td>
      <td className="px-6 py-3.5 text-center align-middle">
        <div title={
          !p.salespersonEnabled && p.isEnabled
            ? 'Exception — globally off but enabled for this salesperson'
            : !p.salespersonEnabled
            ? 'Globally disabled — toggle to enable as exception for this salesperson only'
            : ''
        }>
          <TogglePill
            enabled={p.isEnabled}
            onChange={() => handleToggle(p.productId, p.isEnabled, !p.salespersonEnabled)}
          />
        </div>
      </td>
    </tr>
  );
}
