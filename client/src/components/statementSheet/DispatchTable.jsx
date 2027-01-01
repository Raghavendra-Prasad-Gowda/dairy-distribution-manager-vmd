import { getBrandHeaderHex } from '../../utils/constants';
import { fmtQty } from './format';
import { formatCurrency } from '../../utils/dateUtils';

export default function DispatchTable({
  summary,
  labels,
}) {
  return (
    <table>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', width: '34%' }}>Product</th>
          <th className="right">Crates</th>
          <th className="right">Quantity</th>
          <th className="right">Liters</th>
          <th className="right">Kgs</th>
          <th className="right">Total (₹)</th>
        </tr>
      </thead>
      <tbody>
        {summary.brands.map((brand, brandIndex) => {
          return [
            <tr key={`brand-${brand.brandName}`} className="brand-row" style={{ '--brand-color': getBrandHeaderHex(brand.brandName, brandIndex) }}>
              <td>
                {brand.brandName}&nbsp;
                <span style={{ fontWeight: 400, fontSize: 9, opacity: 0.8 }}>
                  ({brand.categories.reduce((s, c) => s + c.products.length, 0)} items)
                </span>
              </td>
              <td className="right">{fmtQty(brand.totalCrates)}</td>
              <td className="right">{fmtQty(brand.totalQty)}</td>
              <td className="right">{fmtQty(brand.totalLiters)}</td>
              <td className="right">{fmtQty(brand.totalKgs)}</td>
              <td className="right">{formatCurrency(brand.totalValue)}</td>
            </tr>,

            // Category header always shown, even for a brand with
            // just one category, so the category is never unlabeled.
            ...brand.categories.flatMap((cat) => [
              <tr key={`cat-${brand.brandName}-${cat.categoryName}`} className="cat-row">
                <td colSpan={6}>{cat.categoryName}</td>
              </tr>,
              ...cat.products.map((p) => (
                <tr key={`${brand.brandName}-${cat.categoryName}-${p.productName}`}>
                  <td>{p.productName}</td>
                  <td className="right">{fmtQty(p.totalCrates)}</td>
                  <td className="right">{fmtQty(p.totalQty)}</td>
                  <td className="right">{fmtQty(p.totalLiters)}</td>
                  <td className="right">{fmtQty(p.totalKgs)}</td>
                  <td className="right">{formatCurrency(p.totalValue)}</td>
                </tr>
              )),
            ]),
          ];
        })}
      </tbody>
      <tfoot>
        <tr className="total-row">
          <td>{labels.dispatchTotalRow}</td>
          <td className="right">{fmtQty(summary.totalCrates)}</td>
          <td className="right">{fmtQty(summary.totalQty)}</td>
          <td className="right">{fmtQty(summary.totalLiters)}</td>
          <td className="right">{fmtQty(summary.totalKgs)}</td>
          <td className="right">{formatCurrency(summary.totalValue)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
