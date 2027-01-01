import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useProductActions({ fetchAll, setProducts }) {
  const [confirmation, setConfirmation] = useState({ isOpen: false });

  const { mutate: archiveProduct, loading: archiving } = useMutation(
    (p) => api.put(`/products/${p.id}`, { isActive: false }),
    { successMessage: 'Product archived', onSuccess: fetchAll }
  );

  const { mutate: toggleShowInReceipt } = useMutation(
    (p) => api.put(`/products/${p.id}`, { showInStockReceipt: !p.showInStockReceipt }),
    {
      onSuccess: (_res, p) => {
        setProducts(prev => prev.map(x => x.id === p.id ? { ...x, showInStockReceipt: !x.showInStockReceipt } : x));
      },
    }
  );

  const confirmArchive = (p) => {
    setConfirmation({
      isOpen: true,
      title: 'Archive Product',
      message: `Archive "${p.name}"? It will be permanently hidden from daily operations. Historical data is preserved for reports.`,
      action: () => archiveProduct(p),
      isDanger: true,
    });
  };

  return { confirmation, setConfirmation, archiving, toggleShowInReceipt, confirmArchive };
}
