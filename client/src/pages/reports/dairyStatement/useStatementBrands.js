import { useState, useEffect } from 'react';
import api from '../../../api/axios';

/** The brand tabs: loaded here when the page stands alone, taken from the parent inside the reports shell. */
export function useStatementBrands({ inShell, shellActiveBrandId, shellBrands }) {
  const [brands, setBrands]        = useState(shellBrands ?? []);
  const [activeBrandId, setActive] = useState(shellActiveBrandId ?? null);
  const [brandsError, setBrandsError] = useState('');
  const [brandsLoading, setBrandsLoading] = useState(true);

  useEffect(() => {
    if (inShell) return;
    api.get('/brands')
      .then((r) => { const b = r.data.data; setBrands(b); if (b.length) setActive(b[0].id); })
      .catch(() => setBrandsError('Failed to load brands'))
      .finally(() => setBrandsLoading(false));
  }, [inShell]);

  useEffect(() => {
    // Syncs local activeBrandId/brands state from the shell parent's props —
    // the same pattern repeated across every shell-aware setup/report page
    // (CategorySetup, RouteSetup, BrandsSetup, SalespersonStatement, …).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (inShell) { setActive(shellActiveBrandId); setBrands(shellBrands ?? []); }
  }, [shellActiveBrandId, shellBrands, inShell]);

  return { brands, activeBrandId, setActive, brandsLoading, brandsError };
}
