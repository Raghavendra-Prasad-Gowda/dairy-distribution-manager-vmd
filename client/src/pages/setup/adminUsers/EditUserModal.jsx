import Modal from '../../../components/ui/Modal';
import { ShieldCheck, Save, EyeOff, Eye } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function EditUserModal({
  editUser,
  setEditUser,
  handleUpdate,
  saving,
  editForm,
  setEditForm,
  showEditPw,
  setShowEditPw,
  me,
}) {
  return (
    <Modal
      open={!!editUser}
      onClose={() => setEditUser(null)}
      title={`Edit — ${editUser?.username}`}
      subtitle="Update account details"
      icon={ShieldCheck}
      accent="emerald"
      size="sm"
      footer={
        <>
          <Button variant="secondary" className="flex-1 justify-center" onClick={() => setEditUser(null)}>Cancel</Button>
          <Button variant="primary" className="flex-1 justify-center" onClick={handleUpdate} disabled={saving || !editForm.username}>
            {saving ? <TumblerSpinner size={14} /> : <Save size={14} />}
            Save
          </Button>
        </>
      }
    >
      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Username</label>
          <input
            type="text"
            value={editForm.username}
            onChange={e => setEditForm(p => ({ ...p, username: e.target.value }))}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
            New Password <span className="normal-case font-normal text-slate-400">(leave blank to keep current)</span>
          </label>
          <div className="relative">
            <input
              type={showEditPw ? 'text' : 'password'}
              value={editForm.password}
              onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))}
              placeholder="Min 6 characters"
              className="w-full px-3 py-2.5 pr-10 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
            />
            <button type="button" onClick={() => setShowEditPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              {showEditPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Role</label>
          <select
            value={editForm.role}
            onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
            disabled={editUser?.id === me?.adminUserId}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50 disabled:opacity-60"
          >
            <option value="admin">Admin</option>
            <option value="superadmin">Super Admin</option>
            <option value="accountant">Accountant</option>
            <option value="dispatcher">Dispatcher</option>
          </select>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-700">Active</label>
          <button
            type="button"
            onClick={() => setEditForm(p => ({ ...p, isActive: !p.isActive }))}
            disabled={editUser?.id === me?.adminUserId}
            className={`relative w-10 h-5 rounded-full transition-colors ${editForm.isActive ? 'bg-emerald-500' : 'bg-slate-300'} disabled:opacity-50`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${editForm.isActive ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </form>
    </Modal>
  );
}
