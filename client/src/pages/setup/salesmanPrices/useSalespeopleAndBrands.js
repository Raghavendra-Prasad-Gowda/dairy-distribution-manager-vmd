import { useState, useEffect } from 'react';
import api from '../../../api/axios';

export default function useSalespeopleAndBrands({ notify }) {
  const [salespeople, setSalespeople]       = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedSpId, setSelectedSpId]     = useState('');
  const [brands, setBrands]                 = useState([]);
  const [activeBrandId, setActiveBrandId]   = useState(null);

  useEffect(() => {
    Promise.all([api.get('/salespeople?all=true'), api.get('/brands')])
      .then(([spRes, brandRes]) => {
        const sp = spRes.data.data.filter(s => s.isActive);
        setSalespeople(sp);
        if (sp.length) setSelectedSpId(String(sp[0].id));
        const b = brandRes.data.data;
        setBrands(b);
        if (b.length) setActiveBrandId(b[0].id);
      })
      .catch(() => notify('Failed to load data', 'error'))
      .finally(() => setInitialLoading(false));
  }, [notify]);

  return {
    salespeople,
    initialLoading,
    selectedSpId,
    setSelectedSpId,
    brands,
    activeBrandId,
    setActiveBrandId,
  };
}
