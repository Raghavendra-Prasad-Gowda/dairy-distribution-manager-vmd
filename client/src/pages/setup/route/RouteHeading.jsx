import { Plus, Navigation } from 'lucide-react';

export default function RouteHeading({ onAdd }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
      <div className="flex items-center gap-2.5">
        <Navigation size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Route Setup</h1>
          <p className="text-emerald-300 text-xs">Manage delivery route numbers per brand</p>
        </div>
      </div>
      <button onClick={onAdd} className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition flex-shrink-0">
        <Plus size={14} /> Add Route
      </button>
    </div>
  );
}
