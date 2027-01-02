import { PRODUCT_COL_MIN_WIDTH } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/dateUtils';
import { formatQty } from '../../../utils/format';

export default function BrandRow({
  colors,
  brandCell,
  brand,
  productCount,
}) {
  return (
    <tr className={colors.header}>
      <td
        className={`${brandCell} left-0 z-[6] px-4 py-2 text-xs font-bold text-white uppercase tracking-wider`}
        style={{ minWidth: PRODUCT_COL_MIN_WIDTH }}
      >
        {brand.brandName}
        <span className="ml-2 font-normal text-slate-300 normal-case tracking-normal">
          {productCount} product{productCount !== 1 ? 's' : ''}
        </span>
      </td>
      <td className={`${brandCell} z-[5]`} />
      <td className={`${brandCell} z-[5] px-3 py-2 text-center text-xs font-bold text-slate-200 tabular-nums`}>
        {brand.hasCrates
          ? (formatQty(brand.totalCrates))
          : <span className="text-slate-500">—</span>}
      </td>
      <td className={`${brandCell} z-[5] px-3 py-2 text-center text-xs font-bold text-slate-200 tabular-nums`}>{brand.totalQty}</td>
      <td className={`${brandCell} z-[5] px-3 py-2 text-center text-xs font-bold text-slate-200 tabular-nums`}>
        {brand.totalLiters != null
          ? (formatQty(brand.totalLiters))
          : <span className="text-slate-500">—</span>}
      </td>
      <td className={`${brandCell} z-[5] px-3 py-2 text-center text-xs font-bold text-slate-200 tabular-nums`}>
        {brand.totalKgs != null
          ? (formatQty(brand.totalKgs))
          : <span className="text-slate-500">—</span>}
      </td>
      <td className={`${brandCell} z-[5] px-3 py-2 text-center text-xs text-slate-500`}>—</td>
      <td className={`${brandCell} z-[5] px-3 py-2 text-center text-xs font-bold text-slate-200 tabular-nums`}>{formatCurrency(brand.totalValue)}</td>
    </tr>
  );
}
