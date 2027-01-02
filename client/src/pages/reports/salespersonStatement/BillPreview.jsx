import Button from '../../../components/ui/Button';
import { Receipt } from 'lucide-react';
import BrandedLoader from '../../../components/ui/BrandedLoader';
import React from 'react';
import { getBrandColors } from '../../../utils/constants';
import { formatBillQty, formatBillRate } from '../../../utils/billDisplay';
import { formatCurrency } from '../../../utils/dateUtils';

export default function BillPreview({
  issuing,
  hasSupply,
  previewLoading,
  setConfirmGenerate,
  preview,
}) {
  return (
    <div className="ddm-card overflow-hidden">
      <div className="px-4 py-3 bg-slate-700 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-white">Bill Preview</h2>
        <Button
          variant="success"
          icon={Receipt}
          loading={issuing}
          disabled={!hasSupply || previewLoading}
          onClick={() => setConfirmGenerate(true)}
        >
          Generate Bill
        </Button>
      </div>

      {previewLoading ? (
        <BrandedLoader size="sm" hideBrand inlinePadY="py-12" />
      ) : !preview ? (
        <p className="px-4 py-10 text-center text-slate-400 text-xs">Select a salesperson and period</p>
      ) : !hasSupply ? null : (
        <div className="overflow-auto max-h-[60vh] table-pin">
          <table className="min-w-full">
            <thead className="bg-emerald-700 sticky top-0 z-10">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-white">Product</th>
                <th className="px-4 py-2 text-right text-xs font-semibold text-white">Qty</th>
                <th className="px-4 py-2 text-right text-xs font-semibold text-white">Rate</th>
                <th className="px-4 py-2 text-right text-xs font-semibold text-white">Amount</th>
              </tr>
            </thead>
            <tbody>
              {preview.lines.map((brand, brandIndex) => (
                <React.Fragment key={brand.brandName}>
                  <tr className={getBrandColors(brand.brandName, brandIndex).header}>
                    <td colSpan={4} className="px-4 py-2 text-xs font-bold text-white uppercase tracking-wide"><span className="sticky left-4 inline-block">{brand.brandName}</span></td>
                  </tr>
                  {brand.products.map((product) => (
                    <tr key={product.productName} className="border-b border-slate-100">
                      <td className="px-4 py-2.5 pl-6 text-xs font-medium text-slate-700">{product.productName}</td>
                      <td className="px-4 py-2.5 text-right text-xs text-slate-600 tabular-nums">{formatBillQty(product)}</td>
                      <td className="px-4 py-2.5 text-right text-xs text-slate-600 tabular-nums">{formatBillRate(product)}</td>
                      <td className="px-4 py-2.5 text-right text-xs font-semibold text-slate-700 tabular-nums">
                        {formatCurrency(product.amount)}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
            <tfoot className="sticky bottom-0 z-10">
              <tr className="bg-slate-800">
                <td colSpan={3} className="px-4 py-2.5 text-right text-xs font-bold text-white uppercase tracking-wide">Total</td>
                <td className="px-4 py-2.5 text-right text-xs font-bold text-white tabular-nums">
                  {formatCurrency(preview.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {preview && !previewLoading && !hasSupply && (
        <p className="px-4 py-3 text-xs text-amber-700 bg-amber-50 border-t border-amber-100">
          No stock was dispatched in this period — there is nothing to bill.
        </p>
      )}
    </div>
  );
}
