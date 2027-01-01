import { AlertCircle, Landmark } from 'lucide-react';
import Button from '../../../components/ui/Button';

export default function DepositOff({
  loading,
  data,
  hasHistory,
  canConfigure,
  activeBrand,
  setConfiguring,
}) {
  return (
    !loading && data && !data.depositEnabled && (
      <div className="mx-4 mt-4 bg-white border border-amber-200 rounded-2xl px-5 py-6 flex items-start gap-3">
        <AlertCircle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-slate-800">{hasHistory ? 'Deposit is off' : 'Deposit not enabled'} for {data.brandName}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {hasHistory && 'Nothing is recorded while it is off; earlier deposit is kept below. '}
            {canConfigure
              ? 'Switch it on and set the rate here, or later under Dairy Settings → Brands.'
              : 'An admin can switch it on under Dairy Settings → Brands.'}
          </p>
          {canConfigure && activeBrand && (
            <Button variant="soft-teal" size="sm" icon={Landmark} className="min-h-[3.5rem]" className="mt-3" onClick={() => setConfiguring(true)}>
              Set up deposit
            </Button>
          )}
        </div>
      </div>
    )
  );
}
