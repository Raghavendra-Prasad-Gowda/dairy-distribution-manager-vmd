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

  const collectionSidebar = useCollectionSidebar({ today, notify });
  const { selectedSpId, mobileDetail, setMobileDetail, openedOn, refreshAllBalances, selectedSp, pendingCount } = collectionSidebar;

  const collectionDetail = useCollectionDetail({ selectedSpId, openedOn });
  const { fetchDetail, setData, balance } = collectionDetail;

  // The accountant records on unlocked dates, and edits/deletes only rows the API flags `canModify`.
  const accountantPaymentLock = useAccountantPaymentLock({
    endpoint: '/salesperson-payments', idField: 'salespersonId', id: selectedSpId, role: user?.role, today,
    allEndpoint: '/salesperson-payments/lock-all',
  });
  const { isAccountant, isFullAdmin, bar } = accountantPaymentLock;

  const { recordCollection, saving } = useRecordCollection({ selectedSpId, today, setData, refreshAllBalances });

  const collectionDeleting = useCollectionDeleting({ fetchDetail, refreshAllBalances });
  const { handleDelete } = collectionDeleting;

  const collectionEditing = useCollectionEditing({ today, handleDelete, isAccountant, fetchDetail, refreshAllBalances });
  const { openEdit, openDelete } = collectionEditing;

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
          collectionSidebar={collectionSidebar}
        />

        {/* ── Right panel ─────────────────────────────────────── */}
        <CollectionDetail
          mobileDetail={mobileDetail}
          selectedSp={selectedSp}
          collectionDetail={collectionDetail}
          recordCollection={recordCollection}
          todaysBillAmount={todaysBillAmount}
          saving={saving}
          accountantPaymentLock={accountantPaymentLock}
          today={today}
          openEdit={openEdit}
          openDelete={openDelete}
        />
      </div>

      <CollectionDialogs
        topUpModal={topUpModal}
        collectionSidebar={collectionSidebar}
        notify={notify}
        fetchDetail={fetchDetail}
        resetModal={resetModal}
        collectionEditing={collectionEditing}
        today={today}
        collectionDeleting={collectionDeleting}
      />

    </div>
  );
}
