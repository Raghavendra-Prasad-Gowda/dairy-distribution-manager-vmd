import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export default function useDairyBrands({ searchParams, notify }) {
  const [brands, setBrands]        = useState([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [activeBrandId, setActive] = useState(null);

  // The ?brandId= the page was opened with seeds the selection once; later URL changes must not refetch.
  const [preferredId] = useState(() => searchParams.get('brandId'));

  useEffect(() => {
    api.get('/brands')
      .then(r => {
        const b = r.data.data;
        setBrands(b);
        if (b.length) {
          const match = preferredId && b.find(x => String(x.id) === String(preferredId));
          setActive(match ? match.id : b[0].id);
        }
      })
      .catch(() => notify('Failed to load brands', 'error'))
      .finally(() => setBrandsLoading(false));
  }, [preferredId, notify]);
  const activeBrand = brands.find(b => b.id === activeBrandId);

  return { brands, brandsLoading, activeBrandId, setActive, activeBrand };
}
