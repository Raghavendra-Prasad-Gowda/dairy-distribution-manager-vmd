import { useState } from 'react';
import api from '../../../api/axios';

export default function useMfaEnrolment({ notify, loadStatus }) {
  const [enrolling, setEnrolling]     = useState(false);
  const [enrollData, setEnrollData]   = useState(null); // { otpauth, qrCodeDataUrl }
  const [confirmCode, setConfirmCode] = useState('');
  const [confirming, setConfirming]   = useState(false);
  const [backupCodes, setBackupCodes] = useState(null); // shown once, right after confirm

  const startEnroll = async () => {
    setEnrolling(true);
    try {
      const res = await api.post('/admin-users/mfa/setup');
      setEnrollData(res.data.data);
    } catch (err) {
      notify(err?.response?.data?.error ?? 'Failed to start MFA setup', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  const cancelEnroll = () => {
    setEnrollData(null);
    setConfirmCode('');
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setConfirming(true);
    try {
      const res = await api.post('/admin-users/mfa/confirm', { code: confirmCode });
      setBackupCodes(res.data.data.backupCodes);
      setEnrollData(null);
      setConfirmCode('');
      notify('MFA enabled successfully', 'success');
      loadStatus();
    } catch (err) {
      notify(err?.response?.data?.error ?? 'Invalid code', 'error');
    } finally {
      setConfirming(false);
    }
  };

  return {
    enrolling,
    enrollData,
    confirmCode,
    setConfirmCode,
    confirming,
    backupCodes,
    setBackupCodes,
    startEnroll,
    cancelEnroll,
    handleConfirm,
  };
}
