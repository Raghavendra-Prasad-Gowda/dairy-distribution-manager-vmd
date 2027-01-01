import { useState } from 'react';
import api from '../../../api/axios';

export default function useOpenForEntry({ date, fetchData, setSelectedSpId, setCollapsedBrands }) {
  const [openLoading, setOpenLoading]         = useState(false);
  const [openConfirm, setOpenConfirm]         = useState(null); // { salespersonId, name }

  async function confirmOpenForEntry() {
    if (!openConfirm) return;
    const { salespersonId } = openConfirm;
    setOpenConfirm(null);
    setOpenLoading(true);
    try {
      await api.post('/dispatches/open-for-entry', { salespersonId, dispatchDate: date });
      await fetchData();
      setSelectedSpId(salespersonId);
      setCollapsedBrands({});
    } catch {
      // fetchData will reset state
    } finally {
      setOpenLoading(false);
    }
  }

  return { openLoading, openConfirm, setOpenConfirm, confirmOpenForEntry };
}
