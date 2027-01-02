import { Fragment } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';
import { formatCurrency } from '../../../utils/dateUtils';
import { calcContainerDisplay } from './shared';

export default function CategoryRows({ routeQuantities, category, setCollapsedCategories, COL_COUNT, items, inputRefs, dateLocked, activeRoute, setData, handleKeyDown, activeColor, locked, catIdx, collapsedCategories }) {
  const { getDisplayQty, getInputVal, setRouteQty } = routeQuantities;
  const isCollapsed   = collapsedCategories[category] ?? (catIdx !== 0);
  const catUnits      = items.reduce((s, p) => s + getDisplayQty(p.id), 0);
  const catAmount     = items.reduce((s, p) => s + getDisplayQty(p.id) * Number(p.costPrice), 0);
  const catFilled     = items.filter(p => getDisplayQty(p.id) > 0).length;
  const catCrateItems = items.filter(p => p.containerType && p.unitsPerContainer && getDisplayQty(p.id) > 0);
  const catCrateCount = catCrateItems.reduce((s, p) => s + getDisplayQty(p.id) / p.unitsPerContainer, 0);
  const catCrateType  = catCrateItems[0]?.containerType;
  const catCrateLabel = catCrateType
    ? `${Number.isInteger(catCrateCount) ? catCrateCount : catCrateCount.toFixed(2)} ${catCrateType.charAt(0).toUpperCase() + catCrateType.slice(1)}${catCrateCount !== 1 ? 's' : ''}`
    : null;

  return (
    <Fragment>
      {/* Category row */}
      <tr
        className="cursor-pointer select-none hover:bg-gray-100 transition-colors"
        onClick={() => setCollapsedCategories(prev => ({ ...prev, [category]: !isCollapsed }))}
      >
        <td colSpan={COL_COUNT} className="border-l-4 border-emerald-500 bg-gray-50 border-b border-gray-200 px-4 py-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="sticky left-4 flex items-center gap-2">
              {isCollapsed ? <ChevronRight size={13} className="text-slate-400 flex-shrink-0" /> : <ChevronDown size={13} className="text-slate-400 flex-shrink-0" />}
              <span className="text-xs font-bold uppercase tracking-wide text-gray-800">{category}</span>
            </span>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-normal">{items.length} items</span>
            {catUnits > 0 && (
              <>
                <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold tabular-nums">{catUnits} units</span>
                {catCrateLabel && <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold tabular-nums">{catCrateLabel}</span>}
                {catAmount > 0 && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-semibold tabular-nums ml-auto">{formatCurrency(catAmount)}</span>}
              </>
            )}
            {catUnits === 0 && (
              <span className={`text-[10px] font-semibold ml-auto ${catFilled > 0 ? 'text-amber-500' : 'text-slate-400'}`}>
                {catFilled}/{items.length} filled
              </span>
            )}
          </div>
        </td>
      </tr>

      {/* Product rows */}
      {!isCollapsed && items.map(p => {
        const displayQty = getDisplayQty(p.id);
        const inputVal   = getInputVal(p.id);
        const amount     = displayQty * Number(p.costPrice);
        const filled     = displayQty > 0;

        return (
          <tr key={p.id} className="hover:bg-gray-50 transition-colors">
            <td className="px-4 py-2.5 border-b border-gray-200 border-r border-gray-100">
              <div className="text-sm font-medium text-gray-900 leading-tight">{p.name}</div>
              <div className="text-[10px] text-gray-400 mt-0.5">
                {p.unitType === 'ml' ? `${p.unitSize ?? '?'}ml` : p.unitType === 'gram' ? `${p.unitSize ?? '?'}g` : 'piece'}
              </div>
            </td>
            <td className="px-4 py-2.5 text-center border-b border-gray-200 border-r border-gray-100">
              <div className="inline-flex items-center gap-1.5">
                <input
                  ref={el => { inputRefs.current[p.id] = el; }}
                  type="number"
                  inputMode="decimal"
                  disabled={dateLocked}
                  value={inputVal}
                  onChange={e => {
                    if (!activeRoute) return;
                    setData(prev => ({ ...prev, dirtyRouteIds: new Set(prev.dirtyRouteIds).add(activeRoute.id) }));
                    setRouteQty(prev => ({
                      ...prev,
                      [p.id]: { ...(prev[p.id] ?? {}), [activeRoute.id]: e.target.value },
                    }));
                  }}
                  onKeyDown={e => handleKeyDown(e, p.id)}
                  step="1" min="0" placeholder="0"
                  className={`w-16 text-center px-1.5 py-1.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:border-transparent tabular-nums transition-all placeholder:text-gray-300 bg-white border-gray-200 ${activeColor.ring} ${locked ? 'font-extrabold text-black disabled:opacity-100 disabled:[-webkit-text-fill-color:#000] disabled:placeholder:[-webkit-text-fill-color:#d1d5db]' : 'font-bold text-gray-800'}`}
                />
                <span className="text-xs text-gray-400">
                  {p.unitType === 'piece' ? 'pcs' : p.unitType === 'gram' ? 'pkts' : 'units'}
                </span>
              </div>
            </td>
            <td className={`px-4 py-2.5 text-center text-xs tabular-nums whitespace-nowrap border-b border-gray-200 border-r border-gray-100 bg-slate-50 ${locked ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
              ₹{parseFloat(Number(p.costPrice).toFixed(4))}
            </td>
            <td className={`px-4 py-2.5 text-center text-xs tabular-nums whitespace-nowrap border-b border-gray-200 border-r border-gray-100 bg-amber-50/40 ${locked ? 'font-bold text-amber-900' : 'text-amber-700'}`}>
              {calcContainerDisplay(displayQty, p.containerType, p.unitsPerContainer)}
            </td>
            <td className="px-4 py-2.5 text-center border-b border-gray-200 bg-yellow-50/50">
              <span className={`text-sm tabular-nums whitespace-nowrap ${locked ? 'font-extrabold' : 'font-bold'} ${filled ? 'text-gray-900' : 'text-gray-300'}`}>
                {filled ? formatCurrency(amount) : '—'}
              </span>
            </td>
          </tr>
        );
      })}
    </Fragment>
  );
}
