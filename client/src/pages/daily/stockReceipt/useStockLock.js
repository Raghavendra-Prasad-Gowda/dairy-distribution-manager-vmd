import { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { getIndiaDate, getNextDate } from '../../../utils/dateUtils';

export default function useStockLock({ activeBrand, date, user, notify }) {
  const isPast       = date < getIndiaDate();
  const isFuture     = date > getIndiaDate();
  // Stock is entered and submitted up to tomorrow.
  const isTooFar     = date > getNextDate(getIndiaDate());
  const lockKey      = `${activeBrand?.id}|${date}`;
  // Past days lock to the accountant at IST midnight, "Finalise & Submit" locks a day at once, and an admin can
  // unlock either (the API enforces the same). `lock.key` stops one date's answer showing against another.
  const [lock, setLock]                         = useState({ key: null, locked: false, submitted: false, reopened: false });
  const [lockSaving, setLockSaving]             = useState(false);
  const [confirmSubmit, setConfirmSubmit]       = useState(false);
  const lockLoaded   = lock.key === lockKey;
  const locked       = lockLoaded ? lock.locked : isPast;
  const submitted    = lockLoaded && lock.submitted;
  const reopened     = lockLoaded && lock.reopened;
  const isAccountant = user?.role === 'accountant';
  const dateLocked   = isAccountant && locked;
  // Admins see the banner for past dates, and for today while it is locked or reopened.
  const showAccessBanner = (user?.role === 'admin' || user?.role === 'superadmin')
    && !isTooFar && (isPast || locked || reopened);

  // ─── Accountant lock ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeBrand || isTooFar) return;
    let cancelled = false;
    api.get(`/stock-receipts/lock?brandId=${activeBrand.id}&date=${date}`)
      .then(r => {
        if (cancelled) return;
        const d = r.data.data;
        setLock({ key: `${activeBrand.id}|${date}`, locked: d?.locked === true, submitted: d?.submitted === true, reopened: d?.reopened === true });
      })
      .catch(() => { if (!cancelled) notify('Could not check whether this date is locked.', 'error'); });
    return () => { cancelled = true; };
  }, [activeBrand, date, isTooFar, notify]);

  const toggleLock = async () => {
    setLockSaving(true);
    try {
      await api.put('/stock-receipts/lock', { brandId: activeBrand.id, date, locked: !locked });
      setLock({ key: lockKey, locked: !locked, submitted: !locked, reopened: locked && !isFuture });
      notify(locked ? 'Unlocked for the accountant.' : 'Locked for the accountant.', 'success');
    } catch (e) {
      notify(e.response?.data?.error ?? 'Could not change the lock.', 'error');
    } finally {
      setLockSaving(false);
    }
  };

  const handleSubmit = async () => {
    setLockSaving(true);
    try {
      await api.post('/stock-receipts/submit', { brandId: activeBrand.id, date });
      setLock({ key: lockKey, locked: true, submitted: true, reopened: false });
      notify('Submitted. Ask an admin if you need to change it.', 'success');
    } catch (e) {
      notify(e.response?.data?.error ?? 'Submit failed.', 'error');
    } finally {
      setLockSaving(false);
    }
  };

  return {
    isPast,
    isFuture,
    isTooFar,
    lockKey,
    isAccountant,
    dateLocked,
    showAccessBanner,
    lockSaving,
    confirmSubmit,
    setConfirmSubmit,
    lockLoaded,
    locked,
    submitted,
    reopened,
    toggleLock,
    handleSubmit,
  };
}
