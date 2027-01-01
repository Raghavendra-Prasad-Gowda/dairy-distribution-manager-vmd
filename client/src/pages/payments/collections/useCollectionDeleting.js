import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useCollectionDeleting({ fetchDetail, refreshAllBalances }) {
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, amount, mode }

  const handleDelete = (id, amount, mode) => {
    setDeleteConfirm({ id, amount, mode });
  };

  const { mutate: confirmDelete, loading: deleting } = useMutation(
    (id) => api.delete(`/salesperson-payments/${id}`),
    { successMessage: 'Record deleted', onSuccess: () => { setDeleteConfirm(null); fetchDetail(); refreshAllBalances(); } }
  );

  return { deleteConfirm, setDeleteConfirm, handleDelete, confirmDelete, deleting };
}
