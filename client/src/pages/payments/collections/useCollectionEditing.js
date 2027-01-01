import { useState } from 'react';
import { useDisclosure } from '../../../hooks/useDisclosure';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useCollectionEditing({ today, handleDelete, isAccountant, fetchDetail, refreshAllBalances }) {
  // Edit modal state
  const [editPayment, setEditPayment] = useState(null);
  const [editForm,    setEditForm]    = useState({});

  // PIN gate state
  const pinModal = useDisclosure();
  const [pendingAction, setPendingAction] = useState(null); // { type: 'edit'|'delete', payment }

  const handleEdit = (p) => {
    setEditPayment(p);
    setEditForm({
      amount:      String(p.amount ?? ''),
      paymentDate: p.paymentDate?.slice(0, 10) ?? today,
      paymentMode: p.paymentMode ?? 'Cash',
      reference:   p.reference ?? '',
    });
  };

  const startAction = ({ type, payment: p }) => {
    if (type === 'edit') handleEdit(p);
    else if (type === 'delete') handleDelete(p.id, p.amount, p.paymentMode);
  };

  // Admins confirm with the edit PIN; the accountant is limited by the lock instead, so is never asked.
  const requestAction = (action) => {
    if (isAccountant) return startAction(action);
    setPendingAction(action);
    pinModal.open();
  };
  const openEdit = (p) => requestAction({ type: 'edit', payment: p });
  const openDelete = (p) => requestAction({ type: 'delete', payment: p });

  const onPinSuccess = () => {
    // PinModal deliberately never closes itself on success (see its own
    // comment) — the caller owns that. Forgetting this call left the PIN
    // dialog sitting on top of the Edit Collection form after a correct PIN.
    pinModal.close();
    if (!pendingAction) return;
    startAction(pendingAction);
    setPendingAction(null);
  };

  const { mutate: updateCollection, loading: editSaving } = useMutation(
    () => api.put(`/salesperson-payments/${editPayment.id}`, {
      ...editForm,
      amount: parseFloat(editForm.amount),
    }),
    { successMessage: 'Collection updated', onSuccess: () => { setEditPayment(null); fetchDetail(); refreshAllBalances(); } }
  );

  return {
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
  };
}
