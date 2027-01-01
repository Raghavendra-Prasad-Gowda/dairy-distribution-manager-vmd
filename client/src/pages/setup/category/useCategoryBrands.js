import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export default function useCategoryBrands({ inShell, shellBrands, shellActiveBrandId, notify }) {
  // Only used in standalone (non-shell) mode — in shell mode the active brand
  // and brand list are derived directly from the shell props below, instead
  // of being mirrored into state via an effect.
  const [ownBrands, setBrands]        = useState([]);
  const [ownActiveBrandId, setActive] = useState(null);
  const brands        = inShell ? (shellBrands ?? []) : ownBrands;
  const activeBrandId = inShell ? shellActiveBrandId : ownActiveBrandId;
  const [brandsLoading, setBrandsLoading] = useState(true);

  useEffect(() => {
    if (inShell) return;
    api.get('/brands')
      .then(r => { const b = r.data.data; setBrands(b); if (b.length) setActive(b[0].id); })
      .catch(() => notify('Failed to load brands', 'error'))
      .finally(() => setBrandsLoading(false));
  }, [inShell, notify]);

  return { setActive, brands, activeBrandId, brandsLoading };
}
