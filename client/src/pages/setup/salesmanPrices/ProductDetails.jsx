import { formatDateShort } from '../../../utils/dateUtils';

const UNIT_SUFFIX = { ml: 'ml', gram: 'g' };

function unitText({ unitType, unitSize }) {
  if (UNIT_SUFFIX[unitType] && unitSize) return `${unitSize} ${UNIT_SUFFIX[unitType]}`;
  return unitType ?? '—';
}

function Field({ label, children }) {
  return (
    <div>
      <p className="text-slate-400 uppercase tracking-wider font-semibold mb-0.5">{label}</p>
      <p className="text-slate-700 font-semibold tabular-nums">{children}</p>
    </div>
  );
}

function CurrentPrice({ product, fmt }) {
  if (product.currentPrice == null) return null;
  return (
    <div className="col-span-2 pt-2 border-t border-slate-200">
      <p className="text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Current Price</p>
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-emerald-700 font-bold tabular-nums">{fmt(product.currentPrice)}</p>
        {product.currentEffective && (
          <p className="text-[10px] text-slate-500 tabular-nums">since {formatDateShort(product.currentEffective)}</p>
        )}
      </div>
    </div>
  );
}

function UpcomingPrice({ product, fmt }) {
  if (product.upcomingPrice == null) return null;
  return (
    <div className="col-span-2 pt-2 border-t border-amber-200 bg-amber-50/40 -mx-4 -mb-4 px-4 py-2 rounded-b-xl">
      <p className="text-amber-600 uppercase tracking-wider font-semibold mb-0.5">Upcoming · saving will replace this</p>
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-amber-700 font-bold tabular-nums">{fmt(product.upcomingPrice)}</p>
        {product.upcomingEffective && (
          <p className="text-[10px] text-amber-700/80 tabular-nums">from {formatDateShort(product.upcomingEffective)}</p>
        )}
      </div>
    </div>
  );
}

/** The product being repriced, read only. */
export default function ProductDetails({ product, fmt }) {
  const { productName, brandName, category, containerType, unitsPerContainer } = product;
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <div>
        <p className="text-sm font-bold text-slate-900 leading-tight">{productName}</p>
        <div className="flex items-center gap-2 mt-1">
          {brandName && (
            <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">{brandName}</span>
          )}
          {category && (
            <span className="text-[10px] font-semibold bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">{category}</span>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
        <Field label="Unit">{unitText(product)}</Field>
        {containerType && unitsPerContainer && <Field label="Pack">{`${unitsPerContainer} / ${containerType}`}</Field>}
        <Field label="Dairy Cost">{fmt(product.dairyCostPrice)}</Field>
        <Field label="Dairy Selling">{fmt(product.dairySellingPrice)}</Field>
        <CurrentPrice product={product} fmt={fmt} />
        <UpcomingPrice product={product} fmt={fmt} />
      </div>
    </div>
  );
}
