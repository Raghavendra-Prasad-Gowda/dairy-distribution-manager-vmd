import { useState } from 'react';
import { Store, Plus, Pencil, X, EyeOff, Eye, Archive, Droplet } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import ConfirmationModal from '../../components/ConfirmationModal';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { getBrandColors } from '../../utils/constants';
import { useApiResource } from '../../hooks/useApiResource';
import { useMutation } from '../../hooks/useMutation';
import { useDisclosure } from '../../hooks/useDisclosure';
import DepositSettingsModal from '../../components/DepositSettingsModal';
import api from '../../api/axios';

// ── Small deposit toggle pill ─────────────────────────────────────────────────

// ── Main page ──────────────────────────────────────────────────────────────────
export default function BrandsSetup({ shellActiveBrandId } = {}) {
  const inShell = shellActiveBrandId != null;
  const { notify } = useNotification();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'superadmin';
  // Deposit config (unlike rename/enable-disable/archive) is not superadmin-
  // gated server-side — see brands.controller.js's update() — so any admin
  // reaching this page (it's not superAdminOnly-routed) can use it.
  const isAdmin      = user?.role === 'admin' || isSuperAdmin;

  const { data: brands, loading, setData: setBrands } = useApiResource('/brands?includeInactive=true', { initialData: [] });

  // Modal state
  const modal = useDisclosure();
  const [editingBrand, setEditingBrand] = useState(null); // null = add mode
  const [formName, setFormName]         = useState('');
  const [copyFromId, setCopyFromId]     = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null); // brand pending enable/disable
  const [confirmArchive, setConfirmArchive] = useState(null); // brand pending archive

  const [depositBrand, setDepositBrand] = useState(null); // brand pending deposit edit

  const openAdd = () => {
    setEditingBrand(null);
    setFormName('');
    setCopyFromId(null);
    modal.open();
  };

  const openEdit = (b) => {
    setEditingBrand(b);
    setFormName(b.name);
    setCopyFromId(null);
    modal.open();
  };

  const closeModal = () => {
    modal.close();
    setEditingBrand(null);
    setFormName('');
    setCopyFromId(null);
  };

  // ── Add / Rename brand ────────────────────────────────────────────────────
  const { mutate: saveBrand, loading: savingBrand } = useMutation(
    async ({ editingBrand: eb, name, copyFromId: cfId }) => {
      if (eb) {
        const original = brands.find(b => b.id === eb.id);
        if (name !== original?.name) {
          await api.put(`/brands/${eb.id}`, { name });
          setBrands(prev => prev.map(b => b.id === eb.id ? { ...b, name } : b));
          notify(`Brand renamed to "${name}"`, 'success');
        }
      } else {
        const res = await api.post('/brands', { name });
        const created = res.data.data;
        setBrands(prev => [...prev, created]);
        if (cfId) {
          try {
            const copyRes = await api.post(`/brands/${created.id}/copy-products`, { sourceBrandId: cfId });
            const { copiedProducts } = copyRes.data.data;
            notify(`Brand "${created.name}" added with ${copiedProducts} product${copiedProducts !== 1 ? 's' : ''} copied`, 'success');
          } catch {
            notify(`Brand "${created.name}" added, but product copy failed`, 'error');
          }
        } else {
          notify(`Brand "${created.name}" added`, 'success');
        }
      }
    },
    { onSuccess: closeModal }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = formName.trim();
    if (!name) return;
    saveBrand({ editingBrand, name, copyFromId });
  };

  // ── Enable / Disable brand ────────────────────────────────────────────────
  const { mutate: handleToggleActive, loading: togglingBrand } = useMutation(
    (b) => api.put(`/brands/${b.id}`, { isActive: !b.isActive }),
    {
      onSuccess: (_res, b) => {
        const nextActive = !b.isActive;
        setBrands(prev => prev.map(x => x.id === b.id ? { ...x, isActive: nextActive } : x));
        notify(`Brand "${b.name}" ${nextActive ? 'enabled' : 'disabled'}`, 'success');
      },
    }
  );

  // ── Archive brand (permanent — no restore from UI) ────────────────────────
  const { mutate: handleArchive, loading: archivingBrand } = useMutation(
    (b) => api.put(`/brands/${b.id}`, { isArchived: true }),
    {
      onSuccess: (_res, b) => {
        setBrands(prev => prev.filter(x => x.id !== b.id));
        notify(`Brand "${b.name}" archived`, 'success');
      },
    }
  );

  const submitting = savingBrand || togglingBrand || archivingBrand;
  const busyMsg = savingBrand
    ? (editingBrand ? 'Renaming brand…' : 'Adding brand…')
    : togglingBrand ? 'Updating brand…'
    : archivingBrand ? 'Archiving brand…' : '';

  return (
    <div className="flex flex-col h-full">

      {/* Saving overlay */}
      <LoadingOverlay open={submitting} message={busyMsg} />

      {/* Header — hidden in shell mode */}
      {!inShell && (
        <div className="flex items-center gap-2.5 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
          <Store size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Brands</h1>
            <p className="text-emerald-300 text-xs">Add, rename and configure deposit for dairy brands</p>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 md:p-8">
        {loading ? (
          <BrandedLoader />
        ) : (
          <div className="max-w-xl">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 bg-emerald-700">
                <p className="text-xs font-bold text-white uppercase tracking-wider">Dairy Brands</p>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={openAdd}
                    className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg shadow-sm transition flex-shrink-0"
                  >
                    <Plus size={13} />
                    Add Brand
                  </button>
                )}
              </div>

              <ul className="divide-y divide-slate-100">
                {brands.map((b, index) => {
                  const colors = getBrandColors(b.name, index);
                  const disabled = b.isActive === false;
                  return (
                    <li key={b.id} className={`flex items-center gap-3 px-5 py-3 ${disabled ? 'opacity-50' : ''}`}>
                      <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors.dot}`} />
                      <span className={`flex-1 text-sm font-medium ${disabled ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                        {b.name}
                      </span>
                      {disabled && (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">
                          Disabled
                        </span>
                      )}
                      {isSuperAdmin && !disabled && (
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                          title="Rename brand"
                        >
                          <Pencil size={13} />
                        </button>
                      )}
                      {isAdmin && !disabled && (
                        <button
                          type="button"
                          onClick={() => setDepositBrand(b)}
                          className={`flex items-center justify-center gap-1 min-w-[6.5rem] text-xs font-bold rounded-full border px-2.5 py-1 whitespace-nowrap transition ${
                            b.depositEnabled
                              ? 'text-teal-700 bg-teal-50 border-teal-200 hover:bg-teal-100'
                              : 'text-slate-500 border-slate-200 hover:text-teal-700 hover:bg-teal-50'
                          }`}
                          title="Deposit settings"
                        >
                          <Droplet size={12} />
                          {b.depositEnabled ? `₹${Number(b.depositPerLitre).toFixed(2)}/L` : 'Set deposit'}
                        </button>
                      )}
                      {!(isAdmin && !disabled) && b.depositEnabled && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-full px-2 py-0.5 whitespace-nowrap">
                          <Droplet size={10} />
                          ₹{Number(b.depositPerLitre).toFixed(2)}/L
                        </span>
                      )}
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => setConfirmToggle(b)}
                          className={`p-1.5 rounded-lg transition ${
                            disabled
                              ? 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
                              : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                          }`}
                          title={disabled ? 'Enable brand' : 'Disable brand'}
                        >
                          {disabled ? <Eye size={13} /> : <EyeOff size={13} />}
                        </button>
                      )}
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => setConfirmArchive(b)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition"
                          title="Archive brand"
                        >
                          <Archive size={13} />
                        </button>
                      )}
                    </li>
                  );
                })}

                {brands.length === 0 && (
                  <li className="px-5 py-6 text-center text-sm text-slate-400 italic">
                    No brands yet — add one above
                  </li>
                )}
              </ul>

              {isSuperAdmin && brands.length > 0 && (
                <p className="px-5 py-2.5 text-[10px] text-slate-400 border-t border-slate-100">
                  Renaming a brand updates its navigation link — old bookmarks may break.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Add / Rename Modal ────────────────────────────────────────────────── */}
      {modal.isOpen && (
        <div className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto" style={{ animation: 'popIn 0.2s ease' }}>

            {/* Modal header */}
            <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                  <Store size={15} className="text-emerald-300" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-tight">
                    {editingBrand ? 'Rename Brand' : 'Add Brand'}
                  </p>
                  <p className="text-emerald-300 text-[11px]">
                    {editingBrand ? 'Update the brand name' : 'Create a new dairy brand'}
                  </p>
                </div>
              </div>
              <button onClick={closeModal} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Brand Name <span className="text-red-400">*</span>
                </label>
                <input
                  autoFocus
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Amul, Nandini, Heritage"
                  className="ddm-input"
                />
              </div>

              {/* Copy products — only shown in add mode when there are existing brands */}
              {!editingBrand && brands.length > 0 && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                    Copy Products From
                  </label>
                  <select
                    value={copyFromId ?? ''}
                    onChange={e => setCopyFromId(e.target.value ? Number(e.target.value) : null)}
                    className="ddm-input"
                  >
                    <option value="">None (start empty)</option>
                    {brands.filter(b => b.isActive !== false).map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                  {copyFromId && (
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      All active products and categories will be copied into the new brand.
                    </p>
                  )}
                </div>
              )}

              <div className="dialog-actions flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !formName.trim()}
                  className="ddm-btn-primary flex-1 justify-center"
                >
                  {editingBrand ? 'Save Changes' : 'Add Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {depositBrand && (
        <DepositSettingsModal
          brand={depositBrand}
          onClose={() => setDepositBrand(null)}
          onSaved={updated => setBrands(prev => prev.map(b => b.id === depositBrand.id ? { ...b, ...updated } : b))}
        />
      )}

      {/* ── Enable / Disable confirmation ─────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={!!confirmToggle}
        onClose={() => setConfirmToggle(null)}
        onConfirm={() => handleToggleActive(confirmToggle)}
        title={confirmToggle?.isActive === false ? 'Enable Brand' : 'Disable Brand'}
        message={
          confirmToggle?.isActive === false
            ? `Enable "${confirmToggle?.name}"? It will reappear across the app — stock entry, reports, and salesman views.`
            : `Disable "${confirmToggle?.name}"? It will be hidden everywhere in the app, including reports. All its data stays safe and reappears if you enable it again.`
        }
        confirmText={confirmToggle?.isActive === false ? 'Enable' : 'Disable'}
        tone={confirmToggle?.isActive === false ? 'success' : 'warning'}
      />

      {/* ── Archive confirmation ─────────────────────────────────────────────── */}
      <ConfirmationModal
        isOpen={!!confirmArchive}
        onClose={() => setConfirmArchive(null)}
        onConfirm={() => handleArchive(confirmArchive)}
        title="Archive Brand"
        message={`Archive "${confirmArchive?.name}"? It will be permanently hidden everywhere in the app and cannot be restored. Historical data is preserved in the database.`}
        confirmText="Archive"
        tone="warning"
        icon={Archive}
      />
    </div>
  );
}
