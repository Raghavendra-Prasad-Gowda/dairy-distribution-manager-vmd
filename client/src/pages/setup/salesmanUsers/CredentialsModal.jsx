import { Edit2, X, EyeOff, Eye, Save } from 'lucide-react';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function CredentialsModal({
  pwModal,
  editingSp,
  handleSaveCredentials,
  pwForm,
  setPwForm,
  showPw,
  setShowPw,
  savingPw,
}) {
  return (
    pwModal.isOpen && editingSp && (
      <div className="modal-overlay fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto" style={{ animation: 'popIn 0.2s ease' }}>
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Edit2 size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Login Credentials</p>
                <p className="text-emerald-300 text-[11px]">{editingSp.name}</p>
              </div>
            </div>
            <button onClick={pwModal.close} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={15} />
            </button>
          </div>
          <form onSubmit={handleSaveCredentials} className="px-5 py-4 space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Username</label>
              <input
                type="text"
                value={pwForm.username}
                onChange={e => setPwForm(p => ({ ...p, username: e.target.value }))}
                placeholder="e.g. ramu.k"
                autoComplete="username"
                className="ddm-input w-full"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={pwForm.password}
                  onChange={e => setPwForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="Leave blank to keep existing"
                  autoComplete="new-password"
                  className="ddm-input w-full pr-9"
                />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Confirm Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm.confirmPassword}
                onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="Repeat new password"
                autoComplete="new-password"
                className="ddm-input w-full"
              />
            </div>
            <div className="dialog-actions flex gap-3 pt-2 border-t border-slate-100">
              <button type="button" onClick={pwModal.close} className="flex-1 border border-slate-200 text-slate-700 font-medium py-2.5 rounded-xl hover:bg-slate-50 transition text-sm">
                Cancel
              </button>
              <button type="submit" disabled={savingPw} className="flex-1 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2">
                {savingPw ? <TumblerSpinner size={14} /> : <Save size={14} />}
                Save Credentials
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
}
