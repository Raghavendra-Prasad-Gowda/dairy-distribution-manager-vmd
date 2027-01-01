import BrandedLoader from '../../../components/ui/BrandedLoader';
import { Edit2, Trash2 } from 'lucide-react';

export default function SalespeopleTable({
  loading,
  paged,
  search,
  openCredentials,
  confirmToggleActive,
  openDeleteConfirm,
}) {
  return (
    <table className="min-w-full divide-y divide-slate-200">
      <thead className="bg-emerald-700 sticky top-0 z-10">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Name</th>
          <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">Route / Phone</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-36">Login</th>
          <th className="px-6 py-3 text-center text-xs font-bold text-white uppercase tracking-wider w-40">Actions</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-slate-100">
        {loading ? (
          <tr><td colSpan={4}><BrandedLoader size="sm" hideBrand inlinePadY="py-12" /></td></tr>
        ) : paged.length === 0 ? (
          <tr>
            <td colSpan={4} className="px-6 py-14 text-center text-slate-400 text-sm">
              {search ? 'No salespeople match your search.' : 'No salespeople yet. Click Add Salesperson to get started.'}
            </td>
          </tr>
        ) : (
          paged.map(sp => (
            <tr key={sp.id} className={`transition-colors hover:bg-slate-50 ${!sp.isActive ? 'opacity-60' : ''}`}>
              <td className="px-6 py-4 align-middle">
                <p className="text-sm font-semibold text-slate-800">{sp.name}</p>
              </td>
              <td className="px-6 py-4 align-middle">
                {sp.route && <p className="text-sm text-slate-600">{sp.route}</p>}
                {sp.phone && <p className="text-xs text-slate-400 mt-0.5">{sp.phone}</p>}
                {!sp.route && !sp.phone && <span className="text-slate-300 text-sm">—</span>}
              </td>
              <td className="px-6 py-4 text-center align-middle whitespace-nowrap">
                {sp.username
                  ? <span className="inline-block text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-semibold">@{sp.username}</span>
                  : <span className="inline-block text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-semibold">No login</span>
                }
              </td>
              <td className="px-4 py-4 text-center align-middle">
                <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                  <button
                    onClick={() => openCredentials(sp)}
                    title="Edit credentials"
                    className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => confirmToggleActive(sp)}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                      sp.isActive
                        ? 'bg-white border-slate-200 text-slate-500 hover:border-red-300 hover:text-red-600'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {sp.isActive ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    onClick={() => openDeleteConfirm(sp)}
                    title="Delete salesperson"
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 size={15} />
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
