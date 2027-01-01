import { Users, X, Save, ArrowUpDown, Plus } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function SalesmanUsersHeader({
  reorderMode,
  setReorderMode,
  handleSaveOrder,
  savingOrder,
  enterReorderMode,
  addModal,
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
      <div className="flex items-center gap-2.5">
        <Users size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Salesman Users</h1>
          <p className="text-emerald-300 text-xs">
            {reorderMode ? 'Drag to set the display order for all views' : 'Manage salesman accounts, login credentials, and active status'}
          </p>
        </div>
      </div>
      {reorderMode ? (
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setReorderMode(false)}
            className="flex items-center gap-1.5 text-xs font-bold text-white border border-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition"
          >
            <X size={14} /> Cancel
          </button>
          <button
            onClick={handleSaveOrder}
            disabled={savingOrder}
            className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 disabled:opacity-60 px-3 py-1.5 rounded-lg transition"
          >
            {savingOrder ? <TumblerSpinner size={14} /> : <Save size={14} />}
            Save Order
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={enterReorderMode}
            className="flex items-center gap-1.5 text-xs font-bold text-white border border-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition"
          >
            <ArrowUpDown size={14} /> Reorder
          </button>
          <button
            onClick={addModal.open}
            className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition"
          >
            <Plus size={14} /> Add Salesperson
          </button>
        </div>
      )}
    </div>
  );
}
