import { useState, useEffect } from 'react';
import { Plus, Navigation } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import ConfirmationModal from '../../components/ConfirmationModal';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import { useNotification } from '../../context/NotificationContext';
import { useApiResource } from '../../hooks/useApiResource';
import { useMutation } from '../../hooks/useMutation';
import { useDisclosure } from '../../hooks/useDisclosure';
import api from '../../api/axios';
import RouteTable from './route/RouteTable';
import RouteModal from './route/RouteModal';

export default function RouteSetup({ shellActiveBrandId, shellBrands } = {}) {
  const inShell = shellActiveBrandId != null;
  const { notify } = useNotification();
  // Only used in standalone (non-shell) mode — in shell mode the active brand
  // and brand list are derived directly from the shell props below, instead
  // of being mirrored into state via an effect.
  const [ownBrands, setBrands]        = useState([]);
  const [ownActiveBrandId, setActive] = useState(null);
  const modal = useDisclosure();
  const [editingRoute, setEditingRoute] = useState(null);
  const [formNumber, setFormNumber]   = useState('');
  const [confirmation, setConfirmation] = useState({ isOpen: false });

  const brands        = inShell ? (shellBrands ?? []) : ownBrands;
  const activeBrandId = inShell ? shellActiveBrandId : ownActiveBrandId;

  const [brandsLoading, setBrandsLoading] = useState(true);
  useEffect(() => {
    if (inShell) return;
    api.get('/brands')
      .then(r => { const b = r.data.data; setBrands(b); if (b.length) setActive(b[0].id); })
      .catch(() => notify('Failed to load brands', 'error'))
      .finally(() => setBrandsLoading(false));
  }, [inShell, notify]);

  const { data: routes, loading, refetch: fetchRoutes } = useApiResource(
    activeBrandId ? `/routes?brandId=${activeBrandId}` : null,
    { initialData: [] }
  );

  const { mutate: saveRoute, loading: savingRoute } = useMutation(
    ({ isEdit, id, routeNumber, displayOrder }) =>
      isEdit
        ? api.put(`/routes/${id}`, { routeNumber })
        : api.post('/routes', { brandId: activeBrandId, routeNumber, displayOrder }),
    {
      onSuccess: (_res, { isEdit }) => {
        notify(isEdit ? 'Route updated' : 'Route added', 'success');
        closeModal();
        fetchRoutes();
      },
    }
  );

  const { mutate: deleteRoute, loading: deletingRoute } = useMutation(
    (id) => api.delete(`/routes/${id}`),
    { successMessage: 'Route deleted', onSuccess: fetchRoutes }
  );

  const submitting = savingRoute || deletingRoute;
  const busyMsg    = savingRoute
    ? (editingRoute ? 'Updating route…' : 'Adding route…')
    : deletingRoute ? 'Deleting route…' : '';

  const openAdd  = () => { setEditingRoute(null); setFormNumber(''); modal.open(); };
  const openEdit = (route) => { setEditingRoute(route); setFormNumber(route.routeNumber); modal.open(); };
  const closeModal = () => { modal.close(); setEditingRoute(null); setFormNumber(''); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formNumber.trim()) return;
    saveRoute({
      isEdit: !!editingRoute,
      id: editingRoute?.id,
      routeNumber: formNumber.trim(),
      displayOrder: routes.length,
    });
  };

  const confirmDelete = (route) => {
    setConfirmation({
      isOpen: true,
      title: 'Delete Route',
      message: `Delete route "${route.routeNumber}"? This will remove it from the stock receipt screen.`,
      action: () => deleteRoute(route.id),
      isDanger: true,
    });
  };

  const activeBrand = brands.find(b => b.id === activeBrandId);

  return (
    <div className="flex flex-col h-full">

      {/* Loading overlay */}
      <LoadingOverlay open={submitting} message={busyMsg} />

      {/* Header — hidden in shell mode */}
      {!inShell && (
        <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <Navigation size={17} className="text-emerald-300 flex-shrink-0" />
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">Route Setup</h1>
              <p className="text-emerald-300 text-xs">Manage delivery route numbers per brand</p>
            </div>
          </div>
          <button onClick={openAdd} className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition flex-shrink-0">
            <Plus size={14} /> Add Route
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="p-5 md:p-8 max-w-2xl mx-auto space-y-5">

          {/* Add Route button shown in shell mode at top of content */}
          {inShell && (
            <div className="flex justify-end">
              <button onClick={openAdd} className="flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 rounded-lg transition">
                <Plus size={14} /> Add Route
              </button>
            </div>
          )}

          {!inShell && brands.length > 0 && (
            <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={id => setActive(id)} />
          )}

          {/* Info banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
            <p className="text-xs text-blue-700 font-medium">
              Routes defined here appear as columns in the <strong>{activeBrand?.name ?? '…'}</strong> Stock Receipt screen.
              Each route represents a delivery vehicle / dispatch number.
            </p>
          </div>

          {/* Route list */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="table-scroll">
              <RouteTable
                loading={loading}
                inShell={inShell}
                brandsLoading={brandsLoading}
                routes={routes}
                activeBrand={activeBrand}
                openEdit={openEdit}
                confirmDelete={confirmDelete}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Add / Edit Modal */}
      <RouteModal
        modal={modal}
        editingRoute={editingRoute}
        closeModal={closeModal}
        handleSubmit={handleSubmit}
        formNumber={formNumber}
        setFormNumber={setFormNumber}
        submitting={submitting}
      />

      <ConfirmationModal
        isOpen={confirmation.isOpen}
        onClose={() => setConfirmation({ ...confirmation, isOpen: false })}
        onConfirm={confirmation.action}
        title={confirmation.title}
        message={confirmation.message}
        isDanger={confirmation.isDanger}
        confirmText="Delete"
      />
    </div>
  );
}
