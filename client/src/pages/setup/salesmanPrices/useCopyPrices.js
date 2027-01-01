import { useState } from 'react';
import api from '../../../api/axios';

export default function useCopyPrices({ notify, selectedSpId, activeBrandId, fetchPrices }) {
  // Copy prices modal
  const [copyFromSpId, setCopyFromSpId]     = useState('');
  const [showCopyModal, setShowCopyModal]   = useState(false);
  const [copyingPrices, setCopyingPrices]   = useState(false);
  const [copyPricesSearch, setCopyPricesSearch] = useState('');

  async function handleCopyPrices() {
    if (!copyFromSpId) { notify('Select a salesman to copy from', 'warning'); return; }
    setCopyingPrices(true);
    notify('Copying prices…', 'loading');
    try {
      await api.post(`/salespeople/${selectedSpId}/prices/copy-from/${copyFromSpId}?brandId=${activeBrandId}`);
      notify('Prices copied successfully', 'success');
      setShowCopyModal(false);
      setCopyFromSpId('');
      fetchPrices();
    } catch (err) {
      notify(err.response?.data?.error ?? 'Failed to copy prices', 'error');
      setCopyingPrices(false);
    }
  }

  return {
    copyFromSpId,
    setCopyFromSpId,
    showCopyModal,
    setShowCopyModal,
    copyingPrices,
    copyPricesSearch,
    setCopyPricesSearch,
    handleCopyPrices,
  };
}
