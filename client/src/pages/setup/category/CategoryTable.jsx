import BrandedLoader from '../../../components/ui/BrandedLoader';
import { Layers, Edit2, Trash2 } from 'lucide-react';

export default function CategoryTable({
  loading,
  inShell,
  brandsLoading,
  paginated,
  search,
  activeBrand,
  startIdx,
  openEdit,
  confirmDelete,
}) {
  return (
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-emerald-700 sticky top-0 z-10">
        <tr>
          <th className="px-6 py-3 text-xs font-bold text-white uppercase tracking-wider w-20">#</th>
          <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Category Name</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-28">Actions</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-slate-100">
        {(loading || (!inShell && brandsLoading)) ? (
          <tr><td colSpan={3}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
        ) : paginated.length === 0 ? (
          <tr>
            <td colSpan={3} className="px-6 py-16 text-center text-slate-400 text-sm">
              <Layers size={32} className="mx-auto mb-3 opacity-30" />
              {search ? 'No categories match your search.' : `No categories yet for ${activeBrand?.name}. Add one above.`}
            </td>
          </tr>
        ) : (
          paginated.map((cat, idx) => (
            <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4 text-xs font-bold text-slate-400 tabular-nums">{startIdx + idx + 1}</td>
              <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                {cat.name}
                {activeBrand?.depositEnabled && cat.depositEnabled && (
                  <span className="ml-2 rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">Deposit</span>
                )}
              </td>
              <td className="px-6 py-4 text-center">
                <div className="flex items-center justify-center gap-3">
                  <button onClick={() => openEdit(cat)} className="text-emerald-600 hover:text-emerald-800 transition-colors" title="Edit">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => confirmDelete(cat)} className="text-red-500 hover:text-red-700 transition-colors" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
