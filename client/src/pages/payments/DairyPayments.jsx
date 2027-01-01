import { useSearchParams } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import BrandTabs from '../../components/BrandTabs';
import AccountantAccessBar from '../../components/AccountantAccessBar';
import { useAccountantPaymentLock } from '../../hooks/useAccountantPaymentLock';
import BulkTopUpModal from '../../components/BulkTopUpModal';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import BrandedLoader from '../../components/ui/BrandedLoader';
import Button from '../../components/ui/Button';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useDisclosure } from '../../hooks/useDisclosure';
import { getIndiaDate } from '../../utils/dateUtils';
import api from '../../api/axios';
import useDairyBrands from './dairy/useDairyBrands';
import useDairyLedger from './dairy/useDairyLedger';
import useRouteBreakdown from './dairy/useRouteBreakdown';
import useDairyPaymentEditing from './dairy/useDairyPaymentEditing';
import useDairyPaymentMutations from './dairy/useDairyPaymentMutations';
import PaymentHistory from './dairy/PaymentHistory';
import PaymentEntry from './dairy/PaymentEntry';
import PaymentDialogs from './dairy/PaymentDialogs';
import PaymentsHeader from './dairy/PaymentsHeader';

export default function DairyPayments() {
  const { notify } = useNotification();
  const { user } = useAuth();
  // Loading pre-existing dues rewrites brand balances irreversibly — superadmin
  // only, mirroring the requireSuperAdmin guard on the API route.
  const isSuperAdmin = user?.role === 'superadmin';
  const topUpModal = useDisclosure();
  const [searchParams] = useSearchParams();

  const today = getIndiaDate();

  const { brands, brandsLoading, activeBrandId, setActive, activeBrand } = useDairyBrands({ searchParams, notify });

  const { loading, fetchAll, balance, payments, history } = useDairyLedger({ activeBrandId, today });

  const { breakdown, paymentPrefill, setPaymentPrefill } = useRouteBreakdown({ activeBrandId, today });

  // The accountant records on unlocked dates, and edits/deletes only rows the API flags `canModify`.
  const { isAccountant, isFullAdmin, blockedMessage, setFormDate, bar } = useAccountantPaymentLock({
    endpoint: '/dairy-payments', idField: 'brandId', id: activeBrandId, role: user?.role, today,
  });

  const {
    pinModal,
    setPendingAction,
    editPayment,
    setEditPayment,
    editForm,
    setEditForm,
    deleteId,
    setDeleteId,
    openEdit,
    openDelete,
    onPinSuccess,
    updatePayment,
    editSaving,
  } = useDairyPaymentEditing({ today, isAccountant, fetchAll });

  const { recordPayment, saving, deletePayment, deleting } = useDairyPaymentMutations({ activeBrandId, fetchAll, setDeleteId });

  return (
    <div className="flex flex-col h-full">

      {/* ── Saving overlay ──────────────────────────────────── */}
      <LoadingOverlay open={saving} message="Recording payment…" />

      {/* Page header */}
      <PaymentsHeader />

      {/* Superadmin action toolbar — kept off the dark header band; the soft
          pill buttons read poorly against emerald-800, and this matches the
          light toolbar convention used for bulk actions elsewhere (e.g.
          Bulk Update Prices on the salesman pricing page). */}
      {isSuperAdmin && (
        <div className="flex items-center justify-end gap-2 px-4 md:px-6 py-2.5 bg-white border-b border-slate-200 flex-shrink-0 flex-wrap">
          <Button variant="soft-warning" size="sm" icon={Wallet} onClick={topUpModal.open}>
            Bulk Top-up
          </Button>
        </div>
      )}

      {/* ── Bulk top-up modal (dues) ─────────────────────────── */}
      {/*
        Deposit top-up used to live here as a second variant of this same
        modal/endpoint, but a deposit top-up is a separate ledger that must
        never touch this dairy's owed-for-stock balance — it now lives on the
        Deposit report tab instead, backed by its own endpoint/table.
      */}
      <BulkTopUpModal
        open={topUpModal.isOpen}
        onClose={topUpModal.close}
        entities={brands}
        notify={notify}
        entryKey="brandId"
        nounSingular="brand"
        nounPlural="brands"
        searchPlaceholder="Search brand…"
        warning={
          <>
            A top-up <strong>increases</strong> what the dairy owes this brand — use it
            to load dues from before the app. It is not a payment.
          </>
        }
        onSaved={async (payload) => {
          const res = await api.post('/dairy-payments/bulk-topup', payload);
          await fetchAll();
          return res.data.data;
        }}
      />

      {/* Brand tabs */}
      {brands.length > 0 && (
        <div className="px-5 md:px-7 pt-4 pb-0 bg-white border-b border-slate-200">
          <BrandTabs brands={brands} activeBrandId={activeBrandId} onChange={setActive} />
        </div>
      )}

      {/* ── Accountant access (admin/superadmin) ── */}
      {isFullAdmin && activeBrandId && <AccountantAccessBar {...bar} />}

      {(loading || brandsLoading) ? (
        <div className="flex-1"><BrandedLoader /></div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="p-5 md:p-6 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

              {/* ── Left column: balance card + form ───────────────── */}
              <PaymentEntry
                balance={balance}
                activeBrand={activeBrand}
                breakdown={breakdown}
                today={today}
                setPaymentPrefill={setPaymentPrefill}
                recordPayment={recordPayment}
                saving={saving}
                setFormDate={setFormDate}
                isAccountant={isAccountant}
                blockedMessage={blockedMessage}
                paymentPrefill={paymentPrefill}
              />

              {/* ── Right column: history ───────────────────────────── */}
              <PaymentHistory
                history={history}
                payments={payments}
                today={today}
                isAccountant={isAccountant}
                openEdit={openEdit}
                openDelete={openDelete}
              />
            </div>
          </div>
        </div>
      )}

      <PaymentDialogs
        pinModal={pinModal}
        setPendingAction={setPendingAction}
        onPinSuccess={onPinSuccess}
        editPayment={editPayment}
        setEditPayment={setEditPayment}
        editForm={editForm}
        setEditForm={setEditForm}
        isAccountant={isAccountant}
        today={today}
        updatePayment={updatePayment}
        editSaving={editSaving}
        deleteId={deleteId}
        setDeleteId={setDeleteId}
        deletePayment={deletePayment}
        deleting={deleting}
      />

    </div>
  );
}
