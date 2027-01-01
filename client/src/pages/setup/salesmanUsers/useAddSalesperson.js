import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useAddSalesperson({ loadSalespeople, notify }) {
  const addModal = useDisclosure();
  const [newSp, setNewSp]                   = useState({ name: '', phone: '', route: '', username: '', password: '' });
  const [showNewPw, setShowNewPw]           = useState(false);

  const { mutate: addSalesperson, loading: submitting } = useMutation(
    (payload) => api.post('/salespeople', payload),
    {
      successMessage: 'Salesperson added',
      onSuccess: () => {
        setNewSp({ name: '', phone: '', route: '', username: '', password: '' });
        setShowNewPw(false);
        addModal.close();
        loadSalespeople();
      },
    }
  );

  const handleAddSalesperson = (e) => {
    e.preventDefault();
    if (newSp.username && !newSp.password) { notify('Password is required when setting a username', 'warning'); return; }
    if (!newSp.username && newSp.password) { notify('Username is required when setting a password', 'warning'); return; }
    notify('Adding salesperson…', 'loading');
    const payload = { name: newSp.name, phone: newSp.phone || undefined, route: newSp.route || undefined };
    if (newSp.username) { payload.username = newSp.username; payload.password = newSp.password; }
    addSalesperson(payload);
  };

  return {
    addModal,
    newSp,
    setNewSp,
    showNewPw,
    setShowNewPw,
    submitting,
    handleAddSalesperson,
  };
}
