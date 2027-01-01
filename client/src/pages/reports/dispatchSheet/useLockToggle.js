import { useState } from 'react';
import api from '../../../api/axios';

export default function useLockToggle({ fetchData }) {
  const [lockLoading, setLockLoading]         = useState(false);
  const [lockConfirm, setLockConfirm]         = useState(null); // { dispatchId, isLocked, name }

  function handleLockToggle(dispatchId, currentlyLocked, name) {
    setLockConfirm({ dispatchId, isLocked: currentlyLocked, name });
  }

  async function confirmLockToggle() {
    if (!lockConfirm) return;
    const { dispatchId, isLocked } = lockConfirm;
    setLockConfirm(null);
    setLockLoading(true);
    try {
      const action = isLocked ? 'unlock' : 'lock';
      await api.patch(`/dispatches/${dispatchId}/${action}`);
      await fetchData();
    } catch {
      // fetchData will reset state
    } finally {
      setLockLoading(false);
    }
  }

  return { lockLoading, lockConfirm, setLockConfirm, handleLockToggle, confirmLockToggle };
}
