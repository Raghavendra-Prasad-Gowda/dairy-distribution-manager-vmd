import BrandedLoader from '../../../components/ui/BrandedLoader';
import { Navigation, Edit2, Trash2 } from 'lucide-react';

export default function RouteTable({
  loading,
  inShell,
  brandsLoading,
  routes,
  activeBrand,
  openEdit,
  confirmDelete,
}) {
  return (
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-emerald-700">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider w-20">#</th>
          <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Route Number</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-28">Actions</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-slate-100">
        {(loading || (!inShell && brandsLoading)) ? (
          <tr><td colSpan={3}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
        ) : routes.length === 0 ? (
          <tr>
            <td colSpan={3} className="px-6 py-16 text-center text-slate-400 text-sm">
              <Navigation size={32} className="mx-auto mb-3 opacity-30" />
              No routes configured for {activeBrand?.name ?? 'this brand'}. Add one above.
            </td>
          </tr>
        ) : (
          routes.map((route, idx) => (
            <tr key={route.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4 text-xs font-bold text-slate-400 tabular-nums">{idx + 1}</td>
              <td className="px-6 py-4">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
                  <span className="text-sm font-bold text-slate-800">Route {route.routeNumber}</span>
                </span>
              </td>
              <td className="px-6 py-4 text-center">
                <div className="flex items-center justify-center gap-3">
                  <button onClick={() => openEdit(route)} className="text-emerald-600 hover:text-emerald-800 transition-colors" title="Edit">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => confirmDelete(route)} className="text-red-500 hover:text-red-700 transition-colors" title="Delete">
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
