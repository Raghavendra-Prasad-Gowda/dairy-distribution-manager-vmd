import BrandedLoader from '../../../components/ui/BrandedLoader';
import CategoryRows from './CategoryRows';
import { formatCurrency } from '../../../utils/dateUtils';

export default function ReceiptTable({
  stockLock,
  stockEntries,
  rowNavigation,
  activeRoute,
  COL_COUNT,
  setCollapsedCategories,
  getDisplayQty,
  getInputVal,
  setRouteQty,
  activeColor,
  collapsedCategories,
  displayTotalUnits,
  displayTotalCrates,
  crateLabel,
  displayTotalAmount,
}) {
  const { dateLocked, locked } = stockLock;
  const { loading, setData } = stockEntries;
  const { groupedData, inputRefs, handleKeyDown } = rowNavigation;
  return (
    <div className="mx-4 mb-4 mt-3 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto overflow-y-auto max-h-[65vh]" style={{ WebkitOverflowScrolling: 'touch' }}>
        <table className="w-full text-sm border-separate border-spacing-0" style={{ minWidth: 560 }}>
          <colgroup>
            <col style={{ width: '38%' }} />
            <col style={{ width: '16%' }} />
            <col style={{ width: '14%' }} />
            <col style={{ width: '18%' }} />
            <col style={{ width: '14%' }} />
          </colgroup>
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="bg-emerald-700 px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600">Product</th>
              <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600 whitespace-nowrap">
                {activeRoute ? `Route ${activeRoute.routeNumber}` : 'Units'}
              </th>
              <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600">Rate</th>
              <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider border-r border-emerald-600">Crates/Boxes</th>
              <th className="bg-emerald-700 px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider">Amount</th>
            </tr>
          </thead>

          <tbody className="bg-white">
            {loading ? (
              <tr><td colSpan={COL_COUNT}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
            ) : groupedData.length === 0 ? (
              <tr><td colSpan={COL_COUNT} className="py-10 text-center text-slate-400 text-sm">No products match your search.</td></tr>
            ) : (
              groupedData.map(([category, items], catIdx) => {
                return (
                  <CategoryRows
                  key={category}
                  category={category}
                  setCollapsedCategories={setCollapsedCategories}
                  COL_COUNT={COL_COUNT}
                  items={items}
                  getDisplayQty={getDisplayQty}
                  getInputVal={getInputVal}
                  inputRefs={inputRefs}
                  dateLocked={dateLocked}
                  activeRoute={activeRoute}
                  setData={setData}
                  setRouteQty={setRouteQty}
                  handleKeyDown={handleKeyDown}
                  activeColor={activeColor}
                  locked={locked}
                  catIdx={catIdx}
                  collapsedCategories={collapsedCategories}
                  />
                );
              })
            )}
          </tbody>

          {/* Footer */}
          <tfoot className="sticky bottom-0 z-10">
            <tr>
              <td className="bg-emerald-800 px-4 py-3 text-xs font-bold text-white border-r border-emerald-700">
                {activeRoute ? `Route ${activeRoute.routeNumber}` : 'TOTALS'}
              </td>
              <td className="bg-emerald-800 px-4 py-3 text-center border-r border-emerald-700">
                <span className="text-xs font-bold text-white tabular-nums">{displayTotalUnits > 0 ? displayTotalUnits : '—'}</span>
              </td>
              <td className="bg-emerald-800 px-4 py-3 text-center text-xs text-emerald-400 border-r border-emerald-700" />
              <td className="bg-emerald-800 px-4 py-3 text-center border-r border-emerald-700">
                <span className="text-xs font-bold text-white tabular-nums">
                  {displayTotalCrates > 0 ? `${Number.isInteger(displayTotalCrates) ? displayTotalCrates : displayTotalCrates.toFixed(2)} ${crateLabel}` : '—'}
                </span>
              </td>
              <td className="bg-emerald-800 px-4 py-3 text-center">
                <span className="text-sm font-bold text-amber-300 tabular-nums">{displayTotalAmount > 0 ? formatCurrency(displayTotalAmount) : '—'}</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
