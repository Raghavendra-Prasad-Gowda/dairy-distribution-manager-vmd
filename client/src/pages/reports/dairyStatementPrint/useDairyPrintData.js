import { useEffect, useState } from 'react';
import api from '../../../api/axios';

export function useDairyPrintData({ brandId, from, to }) {
  const [rows,  setRows]  = useState(null);
  const [brand, setBrand] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get(`/reports/dairy-statement?brandId=${brandId}&from=${from}&to=${to}`),
      api.get('/brands'),
    ]).then(([stmtRes, brandsRes]) => {
      setRows(stmtRes.data.data);
      const b = brandsRes.data.data?.find(b => String(b.id) === String(brandId));
      if (b) setBrand(b.name);
    }).catch(() => setError('Failed to load report'));
  }, [brandId, from, to]);

  return { rows, brand, error };
}
