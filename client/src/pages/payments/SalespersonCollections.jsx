import AccountantAccessBar from '../../components/AccountantAccessBar';
import { useAccountantPaymentLock } from '../../hooks/useAccountantPaymentLock';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { useDisclosure } from '../../hooks/useDisclosure';
import { getIndiaDate } from '../../utils/dateUtils';
import useCollectionSidebar from './collections/useCollectionSidebar';
import useCollectionDetail from './collections/useCollectionDetail';
import useCollectionEditing from './collections/useCollectionEditing';
import useCollectionDeleting from './collections/useCollectionDeleting';
import useRecordCollection from './collections/useRecordCollection';
import CollectionDetail from './collections/CollectionDetail';
import CollectionList from './collections/CollectionList';
import CollectionDialogs from './collections/CollectionDialogs';
import CollectionsHeader from './collections/CollectionsHeader';
import CollectionsToolbar from './collections/CollectionsToolbar';
import MobileBackBar from './collections/MobileBackBar';
import { unsettledBill } from './collections/unsettledBill';

export default function SalespersonCollections() {
  const { notify } = useNotification();
  const { user } = useAuth();
  const today = getIndiaDate();
  // Ledger reset wipes history irreversibly — superadmin only, mirroring the
  // requireSuperAdmin guard on that API route. Bulk top-up is less
  // destructive (it's additive, and every other payment action here is
  // already admin-accessible) — any admin can use it, matching requireAdmin
  // on POST /salesperson-payments/bulk-topup.
  const isSuperAdmin = user?.role === 'superadmin';
  const isAdmin       = user?.role === 'admin' || user?.role === 'accountant' || isSuperAdmin;

  const topUpModal = useDisclosure();
  const resetModal = useDisclosure();

  const {
    salespeople,
    allBalances,
    selectedSpId,
    setSelectedSp,
    mobileDetail,
    setMobileDetail,
    spLoading,
    search,
    setSearch,
    filter,
    setFilter,
    openedOn,
    refreshAllBalances,
    selectedSp,
    pendingCount,
    filteredSps,
  } = useCollectionSidebar({ today, notify });

  const { loading, fetchDetail, setData, balance, payments, history } = useCollectionDetail({ selectedSpId, openedOn });

  // The accountant records on unlocked dates, and edits/deletes only rows the API flags `canModify`.
  const { isAccountant, isFullAdmin, blockedMessage, setFormDate, bar } = useAccountantPaymentLock({
    endpoint: '/salesperson-payments', idField: 'salespersonId', id: selectedSpId, role: user?.role, today,
    allEndpoint: '/salesperson-payments/lock-all',
  });

  const { recordCollection, saving } = useRecordCollection({ selectedSpId, today, setData, refreshAllBalances });

  const { deleteConfirm, setDeleteConfirm, handleDelete, confirmDelete, deleting } = useCollectionDeleting({ fetchDetail, refreshAllBalances });

  const {
    editPayment,
    setEditPayment,
    editForm,
    setEditForm,
    pinModal,
    setPendingAction,
    openEdit,
    openDelete,
    onPinSuccess,
    updateCollection,
    editSaving,
  } = useCollectionEditing({ today, handleDelete, isAccountant, fetchDetail, refreshAllBalances });

  const todaysBillAmount = unsettledBill(balance);

  return (
    <div className="flex flex-col h-full">

      {/* Page header */}
      <CollectionsHeader
        isFullAdmin={isFullAdmin}
        selectedSpId={selectedSpId}
        bar={bar}
        mobileDetail={mobileDetail}
        pendingCount={pendingCount}
      />

      {isAdmin && (
        <CollectionsToolbar
          mobileDetail={mobileDetail}
          canTopUp={!isAccountant}
          canReset={isSuperAdmin}
          onTopUp={topUpModal.open}
          onReset={resetModal.open}
        />
      )}

      {/* ── Accountant access (admin/superadmin) ── */}
      {mobileDetail && selectedSp && <MobileBackBar name={selectedSp.name} onBack={() => setMobileDetail(false)} />}
      {isFullAdmin && selectedSpId && <AccountantAccessBar {...bar} mobileView={mobileDetail ? 'detail' : 'list'} />}

      {/* Split panel */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Left panel: always visible ──────────────────────── */}
        <CollectionList
          mobileDetail={mobileDetail}
          search={search}
          setSearch={setSearch}
          setFilter={setFilter}
          filter={filter}
          spLoading={spLoading}
          filteredSps={filteredSps}
          selectedSpId={selectedSpId}
          allBalances={allBalances}
          setSelectedSp={setSelectedSp}
          setMobileDetail={setMobileDetail}
          salespeople={salespeople}
          pendingCount={pendingCount}
        />

        {/* ── Right panel ─────────────────────────────────────── */}
        <CollectionDetail
          mobileDetail={mobileDetail}
          selectedSp={selectedSp}
          loading={loading}
          balance={balance}
          recordCollection={recordCollection}
          todaysBillAmount={todaysBillAmount}
          saving={saving}
          setFormDate={setFormDate}
          isAccountant={isAccountant}
          today={today}
          blockedMessage={blockedMessage}
          history={history}
          payments={payments}
          openEdit={openEdit}
          openDelete={openDelete}
        />
      </div>

      <CollectionDialogs
        topUpModal={topUpModal}
        salespeople={salespeople}
        notify={notify}
        refreshAllBalances={refreshAllBalances}
        selectedSpId={selectedSpId}
        fetchDetail={fetchDetail}
        resetModal={resetModal}
        pinModal={pinModal}
        setPendingAction={setPendingAction}
        onPinSuccess={onPinSuccess}
        editPayment={editPayment}
        setEditPayment={setEditPayment}
        editForm={editForm}
        setEditForm={setEditForm}
        today={today}
        updateCollection={updateCollection}
        editSaving={editSaving}
        deleteConfirm={deleteConfirm}
        setDeleteConfirm={setDeleteConfirm}
        confirmDelete={confirmDelete}
        deleting={deleting}
      />

    </div>
  );
}
