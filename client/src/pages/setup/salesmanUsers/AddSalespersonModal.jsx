import { Users, X } from 'lucide-react';
import AddSalespersonForm from './AddSalespersonForm';

export default function AddSalespersonModal({
  addModal,
  handleAddSalesperson,
  newSp,
  setNewSp,
  showNewPw,
  setShowNewPw,
  submitting,
}) {
  return (
    addModal.isOpen && (
      <div className="modal-overlay fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[calc(100dvh-2rem)]" style={{ animation: 'popIn 0.2s ease' }}>
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Users size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">New Salesperson</p>
                <p className="text-emerald-300 text-[11px]">Fill in the details below</p>
              </div>
            </div>
            <button onClick={addModal.close} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={15} />
            </button>
          </div>
          <AddSalespersonForm
            handleAddSalesperson={handleAddSalesperson}
            newSp={newSp}
            setNewSp={setNewSp}
            showNewPw={showNewPw}
            setShowNewPw={setShowNewPw}
            addModal={addModal}
            submitting={submitting}
          />
        </div>
      </div>
    )
  );
}
