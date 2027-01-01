import Modal from '../../../components/ui/Modal';
import { ShieldCheck, Plus, EyeOff, Eye } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function AddUserModal({
  addModal,
  handleCreate,
  submitting,
  newUser,
  setNewUser,
  showNewPw,
  setShowNewPw,
}) {
  return (
    <Modal
      open={addModal.isOpen}
      onClose={addModal.close}
      title="Add User"
      subtitle="Fill in the details below"
      icon={ShieldCheck}
      accent="emerald"
      size="sm"
      footer={
        <>
          <Button variant="secondary" className="flex-1 justify-center" onClick={addModal.close}>Cancel</Button>
          <Button variant="primary" className="flex-1 justify-center" onClick={handleCreate} disabled={submitting || !newUser.username || !newUser.password}>
            {submitting ? <TumblerSpinner size={14} /> : <Plus size={14} />}
            Create
          </Button>
        </>
      }
    >
      <form onSubmit={handleCreate} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Username</label>
          <input
            type="text"
            value={newUser.username}
            onChange={e => setNewUser(p => ({ ...p, username: e.target.value }))}
            placeholder="e.g. john_admin"
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showNewPw ? 'text' : 'password'}
              value={newUser.password}
              onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))}
              placeholder="Min 6 characters"
              className="w-full px-3 py-2.5 pr-10 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
            />
            <button type="button" onClick={() => setShowNewPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Role</label>
          <select
            value={newUser.role}
            onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
          >
            <option value="admin">Admin</option>
            <option value="superadmin">Super Admin</option>
            <option value="accountant">Accountant</option>
            <option value="dispatcher">Dispatcher</option>
          </select>
        </div>
      </form>
    </Modal>
  );
}
