import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';
import { ROLE_LABEL } from './constants';

export default function useToggleActive({ notify, load }) {
  const [togglingId, setTogglingId]     = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null); // user pending enable/disable

  // ── Quick enable / disable ───────────────────────────────────────────────────
  const { mutate: toggleActive, loading: toggling } = useMutation(
    (u) => api.put(`/admin-users/${u.id}`, { username: u.username, role: u.role, isActive: !u.isActive }),
    {
      onSuccess: (_res, u) => {
        notify(`${ROLE_LABEL[u.role] ?? 'User'} "${u.username}" ${!u.isActive ? 'enabled' : 'disabled'}`, 'success');
        setTogglingId(null);
        load();
      },
    }
  );

  const handleToggleActive = async (u) => {
    setTogglingId(u.id);
    const { ok } = await toggleActive(u);
    if (!ok) setTogglingId(null);
  };
  const confirmToggleActive = (u) => setConfirmToggle(u);

  return {
    togglingId,
    confirmToggle,
    setConfirmToggle,
    toggling,
    handleToggleActive,
    confirmToggleActive,
  };
}
