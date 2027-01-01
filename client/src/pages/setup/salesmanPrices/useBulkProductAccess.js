import { useState } from 'react';
import api from '../../../api/axios';
import { GLOBAL_ID } from './constants';

export default function useBulkProductAccess({ notify, selectedSpId, fetchPrices, isGlobal, fetchGlobal }) {
  // Bulk enable/disable products
  const [showBulkProductModal, setShowBulkProductModal] = useState(false);

  const [bulkProductForm, setBulkProductForm] = useState({
    selectedSalesmen: new Set(),
    selectedProducts: new Set(),
    action: 'enable',
  });
  const [updatingBulkProducts, setUpdatingBulkProducts] = useState(false);
  const [bulkProductSearch, setBulkProductSearch] = useState('');

  // The setter is used to reset this after a bulk product action completes;
  // nothing currently reads the value.
  const [_expandedBrand, setExpandedBrand] = useState(null);

  const [showEnabledOnly, setShowEnabledOnly] = useState(
    () => localStorage.getItem('sp_showEnabledOnly') !== 'false'
  );

  const handleBulkProductUpdate = async () => {
    if (bulkProductForm.selectedSalesmen.size === 0) {
      notify('Select at least one salesman', 'warning');
      return;
    }
    if (bulkProductForm.selectedProducts.size === 0) {
      notify('Select at least one product', 'warning');
      return;
    }

    setUpdatingBulkProducts(true);
    notify('Updating product access…', 'loading');
    try {
      await api.post('/salespeople/products/bulk-update', {
        salespersonIds: Array.from(bulkProductForm.selectedSalesmen),
        products: Array.from(bulkProductForm.selectedProducts).map(prodId => ({
          productId: prodId,
          isEnabled: bulkProductForm.action === 'enable',
        })),
      });

      notify(`Products ${bulkProductForm.action}d for ${bulkProductForm.selectedSalesmen.size} salesman(men)`, 'success');
      setShowBulkProductModal(false);
      setBulkProductForm({
        selectedSalesmen: new Set(),
        selectedProducts: new Set(),
        action: 'enable',
      });
      setBulkProductSearch('');
      setExpandedBrand(null);
      // Refresh the product view
      if (selectedSpId && selectedSpId !== GLOBAL_ID) {
        fetchPrices(selectedSpId);
      } else if (isGlobal) {
        fetchGlobal();
      }
    } catch (err) {
      notify(err.response?.data?.error ?? `Failed to ${bulkProductForm.action} products`, 'error');
    } finally {
      setUpdatingBulkProducts(false);
    }
  };

  return {
    showBulkProductModal,
    setShowBulkProductModal,
    bulkProductForm,
    setBulkProductForm,
    updatingBulkProducts,
    bulkProductSearch,
    setBulkProductSearch,
    showEnabledOnly,
    setShowEnabledOnly,
    handleBulkProductUpdate,
  };
}
