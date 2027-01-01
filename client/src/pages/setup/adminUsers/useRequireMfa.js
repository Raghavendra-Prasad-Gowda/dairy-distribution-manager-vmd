import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useRequireMfa({ notify, load }) {
  const [mfaTogglingId, setMfaTogglingId] = useState(null);
  const [confirmMfaRequire, setConfirmMfaRequire] = useState(null); // user pending mfaRequired toggle

  // ── Require MFA (forces/lifts MFA on another admin/superadmin account) ──────
  const { mutate: setMfaRequired, loading: mfaRequiring } = useMutation(
    (u) => api.put(`/admin-users/${u.id}/mfa-required`, { required: !u.mfaRequired }),
    {
      onSuccess: (_res, u) => {
        notify(
          `MFA ${!u.mfaRequired ? 'required' : 'no longer required'} for "${u.username}"`,
          'success'
        );
        setMfaTogglingId(null);
        load();
      },
    }
  );

  const handleSetMfaRequired = async (u) => {
    setMfaTogglingId(u.id);
    // useMutation's onSuccess is where mfaTogglingId normally clears — but it
    // never runs on failure, which left the row's toggle stuck disabled
    // (and spinning) for the rest of the session. Clear it here too on a
    // failed request.
    const { ok } = await setMfaRequired(u);
    if (!ok) setMfaTogglingId(null);
  };
  const confirmSetMfaRequired = (u) => setConfirmMfaRequire(u);

  return {
    mfaTogglingId,
    confirmMfaRequire,
    setConfirmMfaRequire,
    mfaRequiring,
    handleSetMfaRequired,
    confirmSetMfaRequired,
  };
}
