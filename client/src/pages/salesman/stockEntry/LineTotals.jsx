import { calcContainerDisplay, calcLitres, formatLitres, calcKg, formatKg } from './format';
import { formatCurrency } from '../../../utils/dateUtils';

/** Amount, litres or kilos, and crates for one entered quantity. */
export default function LineTotals({ p, qty }) {
  const crates = calcContainerDisplay(qty, p.containerType, p.unitsPerContainer);
  const litres = formatLitres(calcLitres(qty, p.unitType, p.unitSize));
  const kg     = formatKg(calcKg(qty, p.unitType, p.unitSize));
  return (
    <div className="text-right flex-shrink-0">
      <p className="text-sm font-extrabold text-emerald-700 tabular-nums leading-tight">
        {formatCurrency(qty * (p.sellingPrice ?? 0))}
      </p>
      {litres && <p className="text-sm font-bold text-blue-600 tabular-nums leading-tight">{litres}</p>}
      {kg && <p className="text-sm font-bold text-blue-600 tabular-nums leading-tight">{kg}</p>}
      {crates && <p className="text-xs font-semibold text-amber-600 tabular-nums leading-tight">{crates}</p>}
    </div>
  );
}
