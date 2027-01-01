import { AlertTriangle, Trash2 } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function DeleteSalespersonModal({
  deleteModal,
  deletingSp,
  setDeletingSpId,
  handleDelete,
  deleting,
}) {
  return (
    deleteModal.isOpen && deletingSp && (
      <div className="modal-overlay fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto" style={{ animation: 'popIn 0.2s ease' }}>
          <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle size={22} className="text-red-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Delete {deletingSp.name}?</h3>
              <p className="text-slate-500 text-sm mt-1">This will permanently remove the salesperson. This action cannot be undone.</p>
            </div>
          </div>
          <div className="dialog-actions flex gap-3 px-6 pb-6">
            <button
              onClick={() => { deleteModal.close(); setDeletingSpId(null); }}
              className="flex-1 border border-slate-200 text-slate-700 font-medium py-2.5 rounded-xl hover:bg-slate-50 transition text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2"
            >
              {deleting ? <TumblerSpinner size={14} /> : <Trash2 size={14} />}
              Delete
            </button>
          </div>
        </div>
      </div>
    )
  );
}
