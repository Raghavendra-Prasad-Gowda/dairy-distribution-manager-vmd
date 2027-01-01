import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export default function useDepositBrands({ shellBrands, shellActiveBrandId, inShell, notify }) {
  const [brands, setBrands]               = useState(shellBrands ?? []);
  const [activeBrandId, setActiveBrandId] = useState(shellActiveBrandId ?? null);

  // A deposit top-up only makes sense for a brand that actually has deposit
  // configured — the picker only offers those. The button itself is gated on
  // the currently active/viewed brand specifically (not "any brand
  // somewhere"), so it disappears on a tab like Jersey or Gowardhan that has
  // no deposit configured, even while Nandini elsewhere does.
  const depositEnabledBrands = brands.filter(b => b.depositEnabled);
  const activeBrand           = brands.find(b => b.id === activeBrandId);
  const [brandsLoading, setBrandsLoading] = useState(true);

  useEffect(() => {
    if (inShell) return;
    api.get('/brands').then(r => {
      const list = r.data.data ?? [];
      setBrands(list);
      if (list.length) setActiveBrandId(list[0].id);
    }).catch(() => notify('Could not load the brands.', 'error'))
      .finally(() => setBrandsLoading(false));
  }, [inShell, notify]);

  // Sync local state from shell props when embedded. Adjusted during render
  // (rather than in an Effect) since this is just state derived from props —
  // see https://react.dev/learn/you-might-not-need-an-effect
  const [prevShellActiveBrandId, setPrevShellActiveBrandId] = useState(shellActiveBrandId);
  const [prevShellBrands, setPrevShellBrands] = useState(shellBrands);

  if (inShell && (shellActiveBrandId !== prevShellActiveBrandId || shellBrands !== prevShellBrands)) {
    setPrevShellActiveBrandId(shellActiveBrandId);
    setPrevShellBrands(shellBrands);
    setActiveBrandId(shellActiveBrandId);
    setBrands(shellBrands ?? []);
  }

  return {
    brands,
    setBrands,
    activeBrandId,
    setActiveBrandId,
    depositEnabledBrands,
    activeBrand,
    brandsLoading,
  };
}
