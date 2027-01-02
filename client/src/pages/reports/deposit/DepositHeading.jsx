import { Droplets } from 'lucide-react';
import BrandTabs from '../../../components/BrandTabs';

export default function DepositHeading({ brands, activeBrandId, onChange }) {
  return (
    <>
      <div className="flex items-center gap-3 px-4 md:px-6 py-3.5 bg-emerald-800">
        <Droplets size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Deposit Report</h1>
          <p className="text-emerald-300 text-xs">Deposit per litre over time</p>
        </div>
      </div>
      {brands.length > 0 && (
        <div className="px-4 pt-4">
          <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={onChange} />
        </div>
      )}
    </>
  );
}
