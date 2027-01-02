import { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { useAutoPrint } from '../../../components/print/useAutoPrint';

export default function usePrintData({ brandId, routeId, from, to }) {
  const [data,  setData]  = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const q = [
      brandId ? `&brandId=${brandId}` : '',
      routeId ? `&routeId=${routeId}` : '',
    ].join('');
    api.get(`/reports/stock-summary?from=${from}&to=${to}${q}`)
      .then(r => setData(r.data.data))
      .catch(() => setError('Failed to load report'));
  }, [brandId, from, routeId, to]);

  useAutoPrint(data);

  return { data, error };
}
