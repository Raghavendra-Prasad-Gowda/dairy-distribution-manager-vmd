import { useState } from 'react';
import { Plus } from 'lucide-react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useApiResource } from '../../hooks/useApiResource';
import DepositSettingsModal from '../../components/DepositSettingsModal';
import useBrandForm from './brands/useBrandForm';
import useBrandStatus from './brands/useBrandStatus';
import BrandModal from './brands/BrandModal';
import BrandList from './brands/BrandList';
import BrandsHeading from './brands/BrandsHeading';
import BrandConfirmDialogs from './brands/BrandConfirmDialogs';
import { busyMessage } from './brands/busyMessage';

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

  const [depositBrand, setDepositBrand] = useState(null); // brand pending deposit edit

  const {
    modal,
    editingBrand,
    formName,
    setFormName,
    copyFromId,
    setCopyFromId,
    openAdd,
    openEdit,
    closeModal,
    savingBrand,
    handleSubmit,
  } = useBrandForm({ brands, setBrands, notify });

  const {
    confirmToggle,
    setConfirmToggle,
    confirmArchive,
    setConfirmArchive,
    handleToggleActive,
    togglingBrand,
    handleArchive,
    archivingBrand,
  } = useBrandStatus({ setBrands, notify });

  const submitting = savingBrand || togglingBrand || archivingBrand;
  const busyMsg = busyMessage({ savingBrand, editingBrand, togglingBrand, archivingBrand });

  return (
    <div className="flex flex-col h-full">

      {/* Saving overlay */}
      <LoadingOverlay open={submitting} message={busyMsg} />

      {/* Header — hidden in shell mode */}
      {!inShell && <BrandsHeading />}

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

              <BrandList
                brands={brands}
                isSuperAdmin={isSuperAdmin}
                openEdit={openEdit}
                isAdmin={isAdmin}
                setDepositBrand={setDepositBrand}
                setConfirmToggle={setConfirmToggle}
                setConfirmArchive={setConfirmArchive}
              />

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
      <BrandModal
        modal={modal}
        editingBrand={editingBrand}
        closeModal={closeModal}
        handleSubmit={handleSubmit}
        formName={formName}
        setFormName={setFormName}
        brands={brands}
        copyFromId={copyFromId}
        setCopyFromId={setCopyFromId}
        submitting={submitting}
      />

      {depositBrand && (
        <DepositSettingsModal
          brand={depositBrand}
          onClose={() => setDepositBrand(null)}
          onSaved={updated => setBrands(prev => prev.map(b => b.id === depositBrand.id ? { ...b, ...updated } : b))}
        />
      )}

      <BrandConfirmDialogs
        confirmToggle={confirmToggle}
        setConfirmToggle={setConfirmToggle}
        handleToggleActive={handleToggleActive}
        confirmArchive={confirmArchive}
        setConfirmArchive={setConfirmArchive}
        handleArchive={handleArchive}
      />
    </div>
  );
}
