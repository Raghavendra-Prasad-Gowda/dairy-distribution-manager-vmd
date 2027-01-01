import { useState, useEffect } from 'react';
import { fetchBalance } from './format';

export default function useOwnBalance({ date, salespersonId, notify, dispatch }) {
  // Keyed by date, so a slow or failed load never leaves another day's figures on screen.
  const [ledger, setLedger]           = useState({ date: null, balance: null });
  const balance = ledger.date === date ? ledger.balance : null;

  // ─── Load balance ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!salespersonId) return;
    let cancelled = false;
    fetchBalance(salespersonId, date)
      .then(next => { if (!cancelled) setLedger({ date, balance: next }); })
      .catch(() => {
        if (cancelled) return;
        setLedger({ date, balance: null });
        notify('Could not load your balance.', 'error');
      });
    return () => { cancelled = true; };
  }, [salespersonId, date, dispatch, notify]);

  return { setLedger, balance };
}
