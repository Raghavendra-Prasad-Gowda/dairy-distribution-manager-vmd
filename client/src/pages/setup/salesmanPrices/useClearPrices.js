import { useState } from 'react';
import api from '../../../api/axios';

export default function useClearPrices({ globalProducts, notify, fetchGlobal, activeBrandId, fetchProductView }) {
  // Clear custom prices
  const [clearingProductId, setClearingProductId] = useState(null);

  // View all salesmen prices modal
  const [showAllSalesmenPrices, setShowAllSalesmenPrices] = useState(false);

  // Clear all salesman prices
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);
  const [clearingAllPrices, setClearingAllPrices] = useState(false);

  // Clicking "Clear" opens the confirmation modal; the actual DELETE only
  // fires from doClearCustomPrices, once the admin confirms.
  const [clearConfirmProduct, setClearConfirmProduct] = useState(null);

  const handleClearCustomPrices = (productId) => {
    const product = globalProducts.find(p => p.productId === productId);
    if (!product) return;
    setClearConfirmProduct(product);
  };

  const doClearCustomPrices = async () => {
    const product = clearConfirmProduct;
    if (!product) return;
    setClearingProductId(product.productId);
    notify('Clearing prices…', 'loading');
    try {
      const response = await api.delete(`/products/${product.productId}/salesperson-prices`);
      notify(response.data.data.message, 'success');
      fetchGlobal();
    } catch (e) {
      notify(e.response?.data?.data?.message || e.response?.data?.error || 'Failed to clear prices', 'error');
    } finally {
      setClearingProductId(null);
    }
  };

  const handleClearAllSalesmanPrices = async () => {
    setClearingAllPrices(true);
    notify('Clearing all salesman prices…', 'loading');
    try {
      const brandProducts = globalProducts.filter(p => p.brandId === activeBrandId);
      const allClearedSalespersonIds = new Set();
      const failedProducts = [];

      for (const product of brandProducts) {
        try {
          const response = await api.delete(`/products/${product.productId}/salesperson-prices`);
          const ids = response.data.data.clearedSalespersonIds || [];
          ids.forEach(id => allClearedSalespersonIds.add(id));
        } catch {
          failedProducts.push(product.productName);
        }
      }

      const uniqueSalesmenCount = allClearedSalespersonIds.size;
      if (failedProducts.length > 0) {
        notify(`Could not clear prices for ${failedProducts.join(', ')}. The other products were cleared.`, 'error');
      } else {
        notify(`Cleared all custom prices for ${uniqueSalesmenCount} unique salesmen across ${brandProducts.length} products`, 'success');
      }
      setShowClearAllConfirm(false);
      fetchGlobal();
      fetchProductView();
    } catch {
      notify('Failed to clear all prices', 'error');
    } finally {
      setClearingAllPrices(false);
    }
  };

  return {
    clearingProductId,
    showAllSalesmenPrices,
    setShowAllSalesmenPrices,
    showClearAllConfirm,
    setShowClearAllConfirm,
    clearingAllPrices,
    clearConfirmProduct,
    setClearConfirmProduct,
    handleClearCustomPrices,
    doClearCustomPrices,
    handleClearAllSalesmanPrices,
  };
}
