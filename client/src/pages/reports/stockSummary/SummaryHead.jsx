import { PRODUCT_COL_MIN_WIDTH } from '../../../utils/constants';

export default function SummaryHead() {
  return (
    <thead className="bg-emerald-700 sticky top-0 z-10">
      {/* h-10 (40px) is the natural height of this
          single-line row, pinned explicitly because the
          brand rows below stick at top-10 — the two must
          stay in step. */}
      <tr className="h-10">
        <th
          className="sticky left-0 z-20 bg-emerald-700 px-4 py-2.5 text-left text-[11px] font-bold text-white uppercase tracking-wider border-r border-emerald-600"
          style={{ minWidth: PRODUCT_COL_MIN_WIDTH }}
        >
          Product
        </th>
        <th className="px-3 py-2.5 text-left   text-[11px] font-bold text-white uppercase tracking-wider">Route</th>
        <th className="px-3 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider whitespace-nowrap">Total Crates</th>
        <th className="px-3 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Quantity</th>
        <th className="px-3 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Liters</th>
        <th className="px-3 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider">Kgs</th>
        <th className="px-3 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider whitespace-nowrap">Unit Price</th>
        <th className="px-3 py-2.5 text-center text-[11px] font-bold text-white uppercase tracking-wider whitespace-nowrap">Total Price</th>
      </tr>
    </thead>
  );
}
