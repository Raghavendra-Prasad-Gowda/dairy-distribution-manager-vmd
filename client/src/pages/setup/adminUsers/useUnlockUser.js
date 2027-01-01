import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useUnlockUser({ notify, load }) {
  const [unlockingId, setUnlockingId] = useState(null);

  // ── Unlock (5 wrong passwords or 5 wrong MFA codes locks an account — see
  // server/services/accountLockService.js; it also auto-unlocks after a
  // cooldown, so this button is a way to restore access immediately) ────────
  const { mutate: unlockUser } = useMutation(
    (u) => api.put(`/admin-users/${u.id}/unlock`),
    {
      onSuccess: (_res, u) => {
        notify(`"${u.username}" unlocked`, 'success');
        setUnlockingId(null);
        load();
      },
    }
  );

  const handleUnlock = async (u) => {
    setUnlockingId(u.id);
    const { ok } = await unlockUser(u);
    if (!ok) setUnlockingId(null);
  };

  return { unlockingId, handleUnlock };
}
