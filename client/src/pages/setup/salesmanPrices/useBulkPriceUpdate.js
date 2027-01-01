import { useState } from 'react';
import { getIndiaDate } from '../../../utils/dateUtils';
import api from '../../../api/axios';

export default function useBulkPriceUpdate({ globalProducts, notify }) {
  // Bulk update prices modal
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);

  const [bulkUpdateForm, setBulkUpdateForm] = useState({
    selectedSalesmen: new Set(),
    productPrices: [], // Array of { productId, productName, sellingPrice }
    effectiveFrom: getIndiaDate(),
  });
  const [updatingBulkPrices, setUpdatingBulkPrices] = useState(false);
  const [bulkUpdateProductSearch, setBulkUpdateProductSearch] = useState('');
  const [bulkUpdateSalesmenSearch, setBulkUpdateSalesmenSearch] = useState('');

  // Temp for selecting product to add — the setter is used to reset this after
  // adding a product to the bulk-update list; nothing currently reads the value.
  const [_pendingProductSelection, setPendingProductSelection] = useState('');

  const handleBulkSalesmenToggle = (spId) => {
    setBulkUpdateForm(prev => {
      const newSet = new Set(prev.selectedSalesmen);
      if (newSet.has(spId)) {
        newSet.delete(spId);
      } else {
        newSet.add(spId);
      }
      return { ...prev, selectedSalesmen: newSet };
    });
  };

  const addProductToUpdate = (productId) => {
    const product = globalProducts.find(p => String(p.productId) === String(productId));
    if (!product) return;

    const exists = bulkUpdateForm.productPrices.some(p => String(p.productId) === String(productId));
    if (exists) {
      notify('Product already added', 'warning');
      return;
    }

    setBulkUpdateForm(prev => ({
      ...prev,
      productPrices: [...prev.productPrices, {
        productId: product.productId,
        productName: product.productName,
        category: product.category,
        dairyCostPrice: product.dairyCostPrice,
        dairySellingPrice: product.dairySellingPrice,
        salespersonSellingPrice: '',
      }],
    }));
    setBulkUpdateProductSearch('');
    setPendingProductSelection('');
  };

  const removeProductFromUpdate = (index) => {
    setBulkUpdateForm(prev => ({
      ...prev,
      productPrices: prev.productPrices.filter((_, i) => i !== index),
    }));
  };

  async function handleBulkUpdate() {
    if (bulkUpdateForm.selectedSalesmen.size === 0) {
      notify('Select at least one salesman', 'warning');
      return;
    }
    if (bulkUpdateForm.productPrices.length === 0) {
      notify('Add at least one product', 'warning');
      return;
    }

    for (const p of bulkUpdateForm.productPrices) {
      if (p.salespersonSellingPrice === '') {
        notify(`Enter salesman price for ${p.productName}`, 'warning');
        return;
      }
      const price = parseFloat(p.salespersonSellingPrice);
      if (!(price >= 0)) {
        notify(`Invalid price for ${p.productName}`, 'warning');
        return;
      }
    }

    setUpdatingBulkPrices(true);
    notify('Updating prices…', 'loading');
    try {
      await api.post('/salespeople/bulk-update', {
        salespersonIds: Array.from(bulkUpdateForm.selectedSalesmen),
        productPrices: bulkUpdateForm.productPrices.map(p => ({
          productId: parseInt(p.productId, 10),
          sellingPrice: parseFloat(p.salespersonSellingPrice),
        })),
        effectiveFrom: bulkUpdateForm.effectiveFrom,
      });
      notify(`Prices updated for ${bulkUpdateForm.selectedSalesmen.size} salesmen and ${bulkUpdateForm.productPrices.length} products`, 'success');
      setShowBulkUpdateModal(false);
      setBulkUpdateForm({
        selectedSalesmen: new Set(),
        productPrices: [],
        effectiveFrom: getIndiaDate(),
      });
      setUpdatingBulkPrices(false);
    } catch (err) {
      notify(err.response?.data?.error ?? 'Failed to update prices', 'error');
      setUpdatingBulkPrices(false);
    }
  }

  return {
    showBulkUpdateModal,
    setShowBulkUpdateModal,
    bulkUpdateForm,
    setBulkUpdateForm,
    updatingBulkPrices,
    bulkUpdateProductSearch,
    setBulkUpdateProductSearch,
    bulkUpdateSalesmenSearch,
    setBulkUpdateSalesmenSearch,
    handleBulkSalesmenToggle,
    addProductToUpdate,
    removeProductFromUpdate,
    handleBulkUpdate,
  };
}
