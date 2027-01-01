import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';
import { ROLE_LABEL } from './constants';

export default function useDeleteUser({ notify, load }) {
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── Delete ──────────────────────────────────────────────────────────────────
  const { mutate: deleteUser, loading: deleting } = useMutation(
    () => api.delete(`/admin-users/${deleteTarget.id}`),
    {
      onSuccess: () => {
        notify(`${ROLE_LABEL[deleteTarget.role] ?? 'User'} "${deleteTarget.username}" deleted`, 'success');
        setDeleteTarget(null);
        load();
      },
    }
  );
  const handleDelete = () => deleteUser();

  return { deleteTarget, setDeleteTarget, deleting, handleDelete };
}
