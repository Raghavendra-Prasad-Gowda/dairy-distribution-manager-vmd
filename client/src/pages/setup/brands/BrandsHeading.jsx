import { Store } from 'lucide-react';

export default function BrandsHeading() {
  return (
    <div className="flex items-center gap-2.5 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
      <Store size={17} className="text-emerald-300 flex-shrink-0" />
      <div>
        <h1 className="text-sm font-bold text-white leading-tight">Brands</h1>
        <p className="text-emerald-300 text-xs">Add, rename and configure deposit for dairy brands</p>
      </div>
    </div>
  );
}
