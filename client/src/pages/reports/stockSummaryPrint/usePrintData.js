import { useState, useEffect } from 'react';
import api from '../../../api/axios';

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

  useEffect(() => {
    if (!data) return undefined;
    // Cleared on unmount so leaving the page (or a torn-down test window) never opens a stray print dialog.
    const timer = setTimeout(() => window.print(), 400);
    return () => clearTimeout(timer);
  }, [data]);

  return { data, error };
}
