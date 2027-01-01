import { useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { ChangePinSection } from './adminUsers/ChangePinSection';
import { PlPinToggleSection } from './adminUsers/PlPinToggleSection';
import { MfaSection } from './adminUsers/MfaSection';
import useUserList from './adminUsers/useUserList';
import useAddUser from './adminUsers/useAddUser';
import useToggleActive from './adminUsers/useToggleActive';
import useRequireMfa from './adminUsers/useRequireMfa';
import useUnlockUser from './adminUsers/useUnlockUser';
import useEditUser from './adminUsers/useEditUser';
import useDeleteUser from './adminUsers/useDeleteUser';
import AddUserModal from './adminUsers/AddUserModal';
import EditUserModal from './adminUsers/EditUserModal';
import UserConfirmDialogs from './adminUsers/UserConfirmDialogs';
import UsersTab from './adminUsers/UsersTab';
import UserTabs from './adminUsers/UserTabs';

export default function AdminUsersSetup() {
  const { notify } = useNotification();
  const { user: me } = useAuth();

  const [activeTab, setActiveTab] = useState('users');

  const { loading, load, search, setSearch, filtered } = useUserList();

  const {
    addModal,
    newUser,
    setNewUser,
    showNewPw,
    setShowNewPw,
    submitting,
    handleCreate,
  } = useAddUser({ notify, load });

  const {
    togglingId,
    confirmToggle,
    setConfirmToggle,
    toggling,
    handleToggleActive,
    confirmToggleActive,
  } = useToggleActive({ notify, load });

  const {
    mfaTogglingId,
    confirmMfaRequire,
    setConfirmMfaRequire,
    mfaRequiring,
    handleSetMfaRequired,
    confirmSetMfaRequired,
  } = useRequireMfa({ notify, load });

  const { unlockingId, handleUnlock } = useUnlockUser({ notify, load });

  const {
    editUser,
    setEditUser,
    editForm,
    setEditForm,
    showEditPw,
    setShowEditPw,
    openEdit,
    saving,
    handleUpdate,
  } = useEditUser({ notify, load });

  const { deleteTarget, setDeleteTarget, deleting, handleDelete } = useDeleteUser({ notify, load });

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <LoadingOverlay
        open={submitting || saving || deleting}
        message={deleting ? 'Deleting user…' : submitting ? 'Creating user…' : 'Updating user…'}
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <ShieldCheck size={17} className="text-emerald-300 flex-shrink-0" />
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Admin Users</h1>
            <p className="text-emerald-300 text-xs">Manage admin, super admin, accountant and dispatcher accounts</p>
          </div>
        </div>
        {activeTab === 'users' && (
          <button
            onClick={addModal.open}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-2 rounded-xl transition"
          >
            <Plus size={14} /> Add User
          </button>
        )}
      </div>

      {/* Tab bar */}
      <UserTabs setActiveTab={setActiveTab} activeTab={activeTab} />

      {/* Outer wrapper: scrollable column. On the Users tab only the table scrolls, under a sticky header. */}
      <div className={`flex-1 min-h-0 ${activeTab === 'users' ? 'flex flex-col' : 'overflow-y-auto'}`}>
      <div className={`flex flex-col gap-4 p-4 md:p-6 max-w-3xl mx-auto w-full ${activeTab === 'users' ? 'min-h-0' : ''}`}>

        <UsersTab
          activeTab={activeTab}
          search={search}
          setSearch={setSearch}
          loading={loading}
          filtered={filtered}
          handleUnlock={handleUnlock}
          unlockingId={unlockingId}
          confirmSetMfaRequired={confirmSetMfaRequired}
          me={me}
          mfaTogglingId={mfaTogglingId}
          mfaRequiring={mfaRequiring}
          confirmToggleActive={confirmToggleActive}
          togglingId={togglingId}
          toggling={toggling}
          openEdit={openEdit}
          setDeleteTarget={setDeleteTarget}
        />

        {/* ── PIN tab ─────────────────────────────────────────────────────────── */}
        {activeTab === 'pin' && (
          <>
            <ChangePinSection />
            <PlPinToggleSection />
          </>
        )}

        {/* ── MFA tab ─────────────────────────────────────────────────────────── */}
        {activeTab === 'mfa' && <MfaSection />}

      </div>
      </div>

      {/* ── Add modal ─────────────────────────────────────────────────────────── */}
      <AddUserModal
        addModal={addModal}
        handleCreate={handleCreate}
        submitting={submitting}
        newUser={newUser}
        setNewUser={setNewUser}
        showNewPw={showNewPw}
        setShowNewPw={setShowNewPw}
      />

      {/* ── Edit modal ────────────────────────────────────────────────────────── */}
      <EditUserModal
        editUser={editUser}
        setEditUser={setEditUser}
        handleUpdate={handleUpdate}
        saving={saving}
        editForm={editForm}
        setEditForm={setEditForm}
        showEditPw={showEditPw}
        setShowEditPw={setShowEditPw}
        me={me}
      />

      <UserConfirmDialogs
        deleteTarget={deleteTarget}
        setDeleteTarget={setDeleteTarget}
        handleDelete={handleDelete}
        deleting={deleting}
        confirmToggle={confirmToggle}
        setConfirmToggle={setConfirmToggle}
        handleToggleActive={handleToggleActive}
        confirmMfaRequire={confirmMfaRequire}
        setConfirmMfaRequire={setConfirmMfaRequire}
        handleSetMfaRequired={handleSetMfaRequired}
      />

    </div>
  );
}
