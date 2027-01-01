import Modal from '../../../components/ui/Modal';
import { Lock } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function DisableMfaModal({
  showDisableModal,
  setShowDisableModal,
  handleDisable,
  disablePassword,
  setDisablePassword,
  disabling,
}) {
  return (
    <Modal open={showDisableModal} onClose={() => setShowDisableModal(false)} title="Disable MFA" subtitle="Turns off two-factor login" icon={Lock} accent="red" size="sm">
      <form onSubmit={handleDisable} className="space-y-4">
        <p className="text-xs text-slate-500">Enter your password to confirm disabling two-factor authentication.</p>
        <div>
          <label htmlFor="mfaDisablePassword" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
          <input
            id="mfaDisablePassword"
            type="password"
            value={disablePassword}
            onChange={e => setDisablePassword(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50"
            autoFocus
          />
        </div>
        <div className="dialog-actions flush-5 w-full">
          <button
            type="submit"
            disabled={!disablePassword || disabling}
            className="w-full flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            {disabling ? <TumblerSpinner size={14} /> : <Lock size={14} />}
            Disable MFA
          </button>
        </div>
      </form>
    </Modal>
  );
}
