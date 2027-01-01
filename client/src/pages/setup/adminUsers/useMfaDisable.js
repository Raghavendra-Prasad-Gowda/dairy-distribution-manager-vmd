import { useState } from 'react';
import api from '../../../api/axios';

export default function useMfaDisable({ notify, loadStatus }) {
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disablePassword, setDisablePassword]   = useState('');
  const [disabling, setDisabling]                = useState(false);

  const handleDisable = async (e) => {
    e.preventDefault();
    setDisabling(true);
    try {
      await api.post('/admin-users/mfa/disable', { password: disablePassword });
      notify('MFA disabled', 'success');
      setShowDisableModal(false);
      setDisablePassword('');
      loadStatus();
    } catch (err) {
      notify(err?.response?.data?.error ?? 'Failed to disable MFA', 'error');
    } finally {
      setDisabling(false);
    }
  };

  return {
    showDisableModal,
    setShowDisableModal,
    disablePassword,
    setDisablePassword,
    disabling,
    handleDisable,
  };
}
