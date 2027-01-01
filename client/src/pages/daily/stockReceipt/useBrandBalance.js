import { useState, useEffect } from 'react';
import { fetchBalance } from './shared';

export default function useBrandBalance({ lockKey, activeBrand, date, notify }) {
  // Keyed by brand + date, so a slow or failed load never leaves another day's figures on screen.
  const [ledger, setLedger]                     = useState({ key: null, balance: null });
  const balance                                 = ledger.key === lockKey ? ledger.balance : null;

  // ─── Balance ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!activeBrand) return;
    let cancelled = false;
    const key = `${activeBrand.id}|${date}`;
    fetchBalance(activeBrand.id, date)
      .then(next => { if (!cancelled) setLedger({ key, balance: next }); })
      .catch(() => {
        if (cancelled) return;
        setLedger({ key, balance: null });
        notify('Could not load the balance.', 'error');
      });
    return () => { cancelled = true; };
  }, [activeBrand, date, notify]);

  return { setLedger, balance };
}
