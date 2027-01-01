import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import { Save } from 'lucide-react';

export default function SaveBar({
  loading,
  dirty,
  handleSave,
  saving,
}) {
  return (
    !loading && (
      <div className="border-t border-slate-200 bg-white px-4 py-3 flex items-center gap-3">
        {dirty && (
          <p className="flex-1 text-xs text-amber-600 font-medium">Unsaved changes</p>
        )}
        {!dirty && <div className="flex-1" />}
        <button
          onClick={handleSave}
          disabled={saving || !dirty}
          className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold px-5 py-2.5 rounded-xl transition text-sm shadow-sm"
        >
          {saving ? <TumblerSpinner size={15} /> : <Save size={15} />}
          {saving ? 'Saving…' : 'Save Layout'}
        </button>
      </div>
    )
  );
}
