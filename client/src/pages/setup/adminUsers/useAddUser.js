import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';
import { ROLE_LABEL } from './constants';

export default function useAddUser({ notify, load }) {
  const addModal = useDisclosure();
  const [newUser, setNewUser]           = useState({ username: '', password: '', role: 'admin' });
  const [showNewPw, setShowNewPw]       = useState(false);

  // ── Create ──────────────────────────────────────────────────────────────────
  const { mutate: createUser, loading: submitting } = useMutation(
    (data) => api.post('/admin-users', data),
    {
      onSuccess: (_res, data) => {
        notify(`${ROLE_LABEL[data.role] ?? 'User'} created successfully`, 'success');
        setNewUser({ username: '', password: '', role: 'admin' });
        setShowNewPw(false);
        addModal.close();
        load();
      },
    }
  );

  const handleCreate = (e) => {
    e.preventDefault();
    createUser(newUser);
  };

  return {
    addModal,
    newUser,
    setNewUser,
    showNewPw,
    setShowNewPw,
    submitting,
    handleCreate,
  };
}
