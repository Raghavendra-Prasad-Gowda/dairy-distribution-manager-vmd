import { getBrandHeaderHex } from '../../../utils/constants';
import { formatCurrency } from '../../../utils/dateUtils';
import { fmtPrice } from '../stockSummary/format';
import { formatQty } from '../../../utils/format';

export default function PrintTable({
  productSummary,
  grandTotalKgs,
  grandTotalCrates,
  data,
}) {
  return (
    <table>
      <thead>
        <tr>
          <th style={{ textAlign: 'left', width: '30%' }}>Product</th>
          <th className="right">Qty Received</th>
          <th className="right">Liters</th>
          <th className="right">Kgs</th>
          <th className="right">Crates</th>
          <th className="right">Unit Price (₹)</th>
          <th className="right">Total (₹)</th>
        </tr>
      </thead>
      <tbody>
        {productSummary.map((brand, brandIndex) => {
          const multiCat = brand.categories.length > 1;
          return [
            <tr key={`brand-${brand.brandName}`} className="brand-row" style={{ '--brand-color': getBrandHeaderHex(brand.brandName, brandIndex) }}>
              <td colSpan={2}>
                {brand.brandName}&nbsp;
                <span style={{ fontWeight: 400, fontSize: 9, opacity: 0.8 }}>({brand.productCount} items)</span>
              </td>
              <td className="right">{brand.totalLiters != null ? (formatQty(brand.totalLiters)) : '—'}</td>
              <td className="right">{brand.totalKgs != null ? (formatQty(brand.totalKgs)) : '—'}</td>
              <td className="right">{formatQty(brand.totalCrates)}</td>
              <td />
              <td className="right">{formatCurrency(brand.totalValue)}</td>
            </tr>,

            ...brand.categories.flatMap(cat => [
              multiCat && (
                <tr key={`cat-${brand.brandName}-${cat.name}`} className="cat-row">
                  <td colSpan={7}>{cat.name}</td>
                </tr>
              ),
              ...cat.products.map(p => (
                <tr key={`${brand.brandName}-${cat.name}-${p.productName}`}>
                  <td>{p.productName}</td>
                  <td className="right">{formatQty(p.totalQty)}</td>
                  <td className="right">{p.totalLiters != null ? (formatQty(p.totalLiters)) : '—'}</td>
                  <td className="right">{p.totalKgs != null ? (formatQty(p.totalKgs)) : '—'}</td>
                  <td className="right">{p.totalCrates ?? '—'}</td>
                  <td className="right">{fmtPrice(p.unitPrice)}</td>
                  <td className="right">{formatCurrency(p.totalValue)}</td>
                </tr>
              )),
            ].filter(Boolean)),
          ];
        })}
      </tbody>
      <tfoot>
        <tr className="total-row">
          <td>GRAND TOTAL</td>
          <td className="right">{productSummary.reduce((s, b) => s + b.totalQty, 0).toFixed(2)}</td>
          <td className="right">
            {(() => {
              const gl = productSummary.some(b => b.totalLiters != null)
                ? productSummary.reduce((s, b) => s + (b.totalLiters ?? 0), 0)
                : null;
              return gl != null ? (formatQty(gl)) : '—';
            })()}
          </td>
          <td className="right">
            {grandTotalKgs != null ? (formatQty(grandTotalKgs)) : '—'}
          </td>
          <td className="right">{formatQty(grandTotalCrates)}</td>
          <td />
          <td className="right">{formatCurrency(data.grandTotalReceived)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
