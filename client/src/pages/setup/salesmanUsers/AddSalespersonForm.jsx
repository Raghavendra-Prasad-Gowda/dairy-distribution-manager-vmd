import { EyeOff, Eye, Plus } from 'lucide-react';

export default function AddSalespersonForm({
  handleAddSalesperson,
  newSp,
  setNewSp,
  showNewPw,
  setShowNewPw,
  addModal,
  submitting,
}) {
  return (
    <form onSubmit={handleAddSalesperson} className="overflow-y-auto flex-1">
      <div className="px-5 py-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: 'name',  label: 'Full Name',   req: true,  placeholder: 'e.g. Ramu' },
            { key: 'phone', label: 'Phone',        req: false, placeholder: '+91 XXXXX' },
            { key: 'route', label: 'Route / Area', req: false, placeholder: 'e.g. North Zone' },
          ].map(({ key, label, req, placeholder }) => (
            <div key={key}>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                {label}{req && <span className="text-red-400 ml-1">*</span>}
              </label>
              <input
                value={newSp[key]}
                onChange={e => setNewSp(p => ({ ...p, [key]: e.target.value }))}
                required={req}
                placeholder={placeholder}
                className="ddm-input w-full"
              />
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Login Credentials (optional)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Username</label>
              <input
                type="text"
                value={newSp.username}
                onChange={e => setNewSp(p => ({ ...p, username: e.target.value }))}
                placeholder="e.g. ramu.k"
                autoComplete="username"
                className="ddm-input w-full"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showNewPw ? 'text' : 'password'}
                  value={newSp.password}
                  onChange={e => setNewSp(p => ({ ...p, password: e.target.value }))}
                  placeholder="Min 6 characters"
                  autoComplete="new-password"
                  className="ddm-input w-full pr-9"
                />
                <button type="button" onClick={() => setShowNewPw(v => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dialog-actions flex gap-3 px-5 pb-5 pt-2 border-t border-slate-100">
        <button type="button" onClick={addModal.close} className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="ddm-btn-primary flex-1 justify-center">
          <Plus size={14} /> Add Salesperson
        </button>
      </div>
    </form>
  );
}
