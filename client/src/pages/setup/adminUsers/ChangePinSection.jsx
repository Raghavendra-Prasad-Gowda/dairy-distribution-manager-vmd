import { useNotification } from '../../../context/NotificationContext';
import { useState } from 'react';
import { Lock } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import { PinChangeForm } from './PinChangeForm';

/** Card for changing the edit PIN — superadmin only */
export function ChangePinSection() {
  const { notify } = useNotification();
  const [showModal, setShowModal] = useState(false);

  const handleSuccess = () => {
    notify('Edit PIN changed successfully', 'success');
    setShowModal(false);
  };

  return (
    <>
      <div className="ddm-card p-5">
        <div className="flex items-center gap-2.5 mb-4 pb-3.5 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
            <Lock size={15} className="text-emerald-700" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Edit PIN</p>
            <p className="text-xs text-slate-400">The PIN used to edit or delete payments</p>
          </div>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          This PIN protects sensitive payment edits and deletions. Change it here at any time.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
        >
          <Lock size={14} />
          Change Edit PIN
        </button>
      </div>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Change Edit PIN"
        subtitle="Used to edit and delete records"
        icon={Lock}
        accent="emerald"
        size="sm"
      >
        <PinChangeForm
          apiPath="/pin/update"
          onSuccess={handleSuccess}
        />
      </Modal>
    </>
  );
}
