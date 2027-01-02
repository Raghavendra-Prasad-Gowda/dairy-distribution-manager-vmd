import { Save } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function SaveRouteButton({ onClick, disabled, saving, routeNumber }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold px-4 py-1.5 rounded-xl transition text-sm shadow-sm whitespace-nowrap"
    >
      {saving ? <TumblerSpinner size={14} /> : <Save size={14} />}
      {saving ? 'Saving…' : `Save Route ${routeNumber ?? '—'}`}
    </button>
  );
}
