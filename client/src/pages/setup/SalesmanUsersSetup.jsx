import ConfirmationModal from '../../components/ConfirmationModal';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import { useNotification } from '../../context/NotificationContext';
import useSalespersonList from './salesmanUsers/useSalespersonList';
import useReorder from './salesmanUsers/useReorder';
import useAddSalesperson from './salesmanUsers/useAddSalesperson';
import useToggleSalesperson from './salesmanUsers/useToggleSalesperson';
import useDeleteSalesperson from './salesmanUsers/useDeleteSalesperson';
import useCredentials from './salesmanUsers/useCredentials';
import AddSalespersonModal from './salesmanUsers/AddSalespersonModal';
import CredentialsModal from './salesmanUsers/CredentialsModal';
import DeleteSalespersonModal from './salesmanUsers/DeleteSalespersonModal';
import ReorderPanel from './salesmanUsers/ReorderPanel';
import SalesmanUsersHeader from './salesmanUsers/SalesmanUsersHeader';
import SalespeopleList from './salesmanUsers/SalespeopleList';

export default function SalesmanUsersSetup() {
  const { notify } = useNotification();
  const {
    salespeople,
    loading,
    loadSalespeople,
    setSalespeople,
    search,
    setSearch,
    currentPage,
    setCurrentPage,
    totalFiltered,
    totalPages,
    startIdx,
    endIdx,
    paged,
  } = useSalespersonList();

  const {
    reorderMode,
    setReorderMode,
    reorderList,
    sensors,
    enterReorderMode,
    handleDragEnd,
    savingOrder,
    handleSaveOrder,
  } = useReorder({ salespeople, loadSalespeople, notify });

  const {
    addModal,
    newSp,
    setNewSp,
    showNewPw,
    setShowNewPw,
    submitting,
    handleAddSalesperson,
  } = useAddSalesperson({ loadSalespeople, notify });

  const { confirmToggle, setConfirmToggle, handleToggleActive, confirmToggleActive } = useToggleSalesperson({ setSalespeople, notify });

  const {
    deleteModal,
    setDeletingSpId,
    openDeleteConfirm,
    deleting,
    handleDelete,
    deletingSp,
  } = useDeleteSalesperson({ loadSalespeople, notify, salespeople });

  const {
    pwModal,
    editingSp,
    pwForm,
    setPwForm,
    showPw,
    setShowPw,
    openCredentials,
    savingPw,
    handleSaveCredentials,
  } = useCredentials({ loadSalespeople, notify });

  return (
    <div className="flex flex-col h-full">

      <LoadingOverlay open={submitting} message="Adding salesperson…" />

      {/* Add salesperson modal */}
      <AddSalespersonModal
        addModal={addModal}
        handleAddSalesperson={handleAddSalesperson}
        newSp={newSp}
        setNewSp={setNewSp}
        showNewPw={showNewPw}
        setShowNewPw={setShowNewPw}
        submitting={submitting}
      />

      {/* Edit credentials modal */}
      <CredentialsModal
        pwModal={pwModal}
        editingSp={editingSp}
        handleSaveCredentials={handleSaveCredentials}
        pwForm={pwForm}
        setPwForm={setPwForm}
        showPw={showPw}
        setShowPw={setShowPw}
        savingPw={savingPw}
      />

      {/* Delete confirmation modal */}
      <DeleteSalespersonModal
        deleteModal={deleteModal}
        deletingSp={deletingSp}
        setDeletingSpId={setDeletingSpId}
        handleDelete={handleDelete}
        deleting={deleting}
      />

      {/* Enable / disable confirmation */}
      <ConfirmationModal
        isOpen={!!confirmToggle}
        onClose={() => setConfirmToggle(null)}
        onConfirm={() => handleToggleActive(confirmToggle)}
        title={confirmToggle?.isActive ? 'Disable Salesperson' : 'Enable Salesperson'}
        message={
          confirmToggle?.isActive
            ? `Disable "${confirmToggle?.name}"? They will be hidden from stock entry, dispatch, and reports. Their data stays safe and reappears if you enable them again.`
            : `Enable "${confirmToggle?.name}"? They will reappear across stock entry, dispatch, and reports.`
        }
        confirmText={confirmToggle?.isActive ? 'Disable' : 'Enable'}
        tone={confirmToggle?.isActive ? 'warning' : 'success'}
      />

      {/* Page header */}
      <SalesmanUsersHeader
        reorderMode={reorderMode}
        setReorderMode={setReorderMode}
        handleSaveOrder={handleSaveOrder}
        savingOrder={savingOrder}
        enterReorderMode={enterReorderMode}
        addModal={addModal}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="p-5 md:p-8 max-w-4xl mx-auto space-y-5">

          {/* Reorder mode */}
          <ReorderPanel
            reorderMode={reorderMode}
            sensors={sensors}
            handleDragEnd={handleDragEnd}
            reorderList={reorderList}
          />

          {/* Normal view — hidden while reordering */}
          {!reorderMode && <SalespeopleList
            search={search}
            setSearch={setSearch}
            currentPage={currentPage}
            totalPages={totalPages}
            startIdx={startIdx}
            endIdx={endIdx}
            totalFiltered={totalFiltered}
            setCurrentPage={setCurrentPage}
            loading={loading}
            paged={paged}
            openCredentials={openCredentials}
            confirmToggleActive={confirmToggleActive}
            openDeleteConfirm={openDeleteConfirm}
          />}

        </div>
      </div>
    </div>
  );
}
