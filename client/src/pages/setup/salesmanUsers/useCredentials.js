import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useCredentials({ loadSalespeople, notify }) {
  const pwModal = useDisclosure();
  const [editingSp, setEditingSp]           = useState(null);
  const [pwForm, setPwForm]                 = useState({ username: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw]                 = useState(false);

  const openCredentials = (sp) => {
    setEditingSp(sp);
    setPwForm({ username: sp.username ?? '', password: '', confirmPassword: '' });
    setShowPw(false);
    pwModal.open();
  };

  const { mutate: saveCredentials, loading: savingPw } = useMutation(
    ({ id, payload }) => api.put(`/salespeople/${id}`, payload),
    {
      successMessage: 'Credentials updated',
      onSuccess: () => { pwModal.close(); setEditingSp(null); loadSalespeople(); },
    }
  );

  const handleSaveCredentials = (e) => {
    e.preventDefault();
    if (pwForm.password && pwForm.password !== pwForm.confirmPassword) {
      notify('Passwords do not match', 'warning'); return;
    }
    notify('Updating credentials…', 'loading');
    const payload = {};
    if (pwForm.username !== (editingSp.username ?? '')) payload.username = pwForm.username || null;
    if (pwForm.password) payload.password = pwForm.password;
    if (Object.keys(payload).length === 0) { notify('No changes to save', 'warning'); return; }
    saveCredentials({ id: editingSp.id, payload });
  };

  return {
    pwModal,
    editingSp,
    pwForm,
    setPwForm,
    showPw,
    setShowPw,
    openCredentials,
    savingPw,
    handleSaveCredentials,
  };
}
