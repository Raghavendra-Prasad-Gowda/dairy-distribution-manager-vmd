import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';
import { ROLE_LABEL } from './constants';

export default function useEditUser({ notify, load }) {
  const [editUser, setEditUser]         = useState(null);
  const [editForm, setEditForm]         = useState({ username: '', password: '', role: 'admin', isActive: true });
  const [showEditPw, setShowEditPw]     = useState(false);

  // ── Edit ────────────────────────────────────────────────────────────────────
  function openEdit(u) {
    setEditUser(u);
    setEditForm({ username: u.username, password: '', role: u.role, isActive: u.isActive });
    setShowEditPw(false);
  }

  const { mutate: updateUser, loading: saving } = useMutation(
    ({ id, payload }) => api.put(`/admin-users/${id}`, payload),
    {
      onSuccess: (_res, { payload }) => {
        notify(`${ROLE_LABEL[payload.role] ?? 'User'} "${payload.username}" updated`, 'success');
        setEditUser(null);
        load();
      },
    }
  );

  const handleUpdate = (e) => {
    e.preventDefault();
    const payload = { username: editForm.username, role: editForm.role, isActive: editForm.isActive };
    if (editForm.password) payload.password = editForm.password;
    updateUser({ id: editUser.id, payload });
  };

  return {
    editUser,
    setEditUser,
    editForm,
    setEditForm,
    showEditPw,
    setShowEditPw,
    openEdit,
    saving,
    handleUpdate,
  };
}
