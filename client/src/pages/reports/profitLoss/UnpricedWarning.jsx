import { AlertTriangle } from 'lucide-react';

// A dispatched product with no resolvable cost price is costed at 0, so its entire revenue lands in profit.
// Say so plainly rather than let the margin read high for an unexplained reason.
export default function UnpricedWarning({ unpriced }) {
  const many = unpriced.length !== 1;
  return (
    <div className="flex items-start gap-2 px-4 md:px-6 py-2.5 bg-amber-50 border-b border-amber-200 flex-shrink-0">
      <AlertTriangle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
      <p className="text-xs text-amber-800">
        <span className="font-bold">
          {unpriced.length} product{many ? 's' : ''} had no cost price
        </span>{' '}
        for this period, so {many ? 'they were' : 'it was'} costed at ₹0 and
        profit is overstated by that much. Set a cost price in Products setup:{' '}
        <span className="font-semibold">
          {unpriced.map(u => [u.brandName, u.productName].filter(Boolean).join(' ')).join(', ')}
        </span>
      </p>
    </div>
  );
}
