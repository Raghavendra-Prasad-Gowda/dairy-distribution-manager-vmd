import { Users, X, Save, ArrowUpDown, Plus } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import PageHeader from '../../../components/PageHeader';

export default function SalesmanUsersHeader({
  reorderMode,
  setReorderMode,
  handleSaveOrder,
  savingOrder,
  enterReorderMode,
  addModal,
}) {
  return (
    <PageHeader icon={Users} title="Salesman Users" subtitle={reorderMode ? 'Drag to set the display order for all views' : 'Manage salesman accounts, login credentials, and active status'}>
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
    </PageHeader>
  );
}
