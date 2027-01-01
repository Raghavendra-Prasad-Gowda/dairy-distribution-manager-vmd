import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export default function useActiveBrand({ brandName, notify }) {
  const [activeBrand, setActiveBrand]           = useState(null);
  const [brandsLoading, setBrandsLoading]       = useState(true);

  // ─── Brand ────────────────────────────────────────────────────────────────
  useEffect(() => {
    api.get('/brands')
      .then(r => {
        const brands   = r.data.data;
        const matched  = brandName
          ? brands.find(b => b.name.toLowerCase() === brandName.toLowerCase())
          : brands[0];
        setActiveBrand(matched ?? null);
      })
      .catch(() => notify('Failed to load brands', 'error'))
      .finally(() => setBrandsLoading(false));
  }, [brandName, notify]);

  return { activeBrand, brandsLoading };
}
