import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useMutation } from './useMutation';
import { useNotification } from '../context/NotificationContext';

/**
 * The accountant's per-date lock on payments of one entity (a brand, a salesperson). Admins check and toggle the
 * date in the access bar; the accountant's lock is read for the date chosen in the payment form.
 */
export function useAccountantPaymentLock({ endpoint, idField, id, role, today, allEndpoint }) {
  const { notify } = useNotification();
  const isAccountant = role === 'accountant';
  const isFullAdmin = role === 'admin' || role === 'superadmin';
  const [lockDate, setLockDate] = useState(today);
  const [formDate, setFormDate] = useState(today);
  const date = isAccountant ? formDate : lockDate;
  // `key` stops one answer showing against another entity or date.
  const key = `${id}|${date}`;
  const [lock, setLock] = useState({ key: null, locked: false });
  const loaded = lock.key === key;
  const locked = loaded && lock.locked;

  useEffect(() => {
    if (!(isFullAdmin || isAccountant) || !id || !date || date > today) return;
    let cancelled = false;
    api.get(`${endpoint}/lock?${idField}=${id}&date=${date}`)
      .then((r) => {
        if (!cancelled) setLock({ key: `${id}|${date}`, locked: r.data.data?.locked === true });
      })
      .catch(() => { if (!cancelled) notify('Could not check whether this date is locked.', 'error'); });
    return () => { cancelled = true; };
  }, [endpoint, idField, isFullAdmin, isAccountant, id, date, today, notify]);

  const { mutate: toggle, loading: saving } = useMutation(
    () => api.put(`${endpoint}/lock`, { [idField]: id, date: lockDate, locked: !locked }),
    {
      successMessage: locked ? 'Unlocked for the accountant.' : 'Locked for the accountant.',
      onSuccess: () => setLock({ key, locked: !locked }),
    }
  );

  const { mutate: toggleAll, loading: savingAll } = useMutation(
    (locked_) => api.put(allEndpoint, { date: lockDate, locked: locked_ }),
    {
      successMessage: 'Updated for all salespeople.',
      onSuccess: (_result, locked_) => setLock({ key, locked: locked_ }),
    }
  );

  let blockedMessage = null;
  if (isAccountant && formDate > today) blockedMessage = 'Future dates cannot be entered.';
  else if (isAccountant && locked) blockedMessage = 'Entries for this date are locked. Ask an admin to unlock them.';

  return {
    isAccountant, isFullAdmin, blockedMessage, setFormDate,
    bar: {
      date: lockDate, onDateChange: setLockDate, today, loaded, locked, saving, onToggle: toggle,
      onToggleAll: allEndpoint ? toggleAll : undefined, savingAll,
    },
  };
}
