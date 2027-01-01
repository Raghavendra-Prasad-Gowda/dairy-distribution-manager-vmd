import { useState } from 'react';
import { getIndiaDate } from '../../../utils/dateUtils';
import api from '../../../api/axios';

export default function useExceptionManager({ notify, fetchGlobal }) {
  // Exception Manager — superadmin only
  const [showExceptionModal, setShowExceptionModal] = useState(false);

  const [exceptionForm, setExceptionForm] = useState({
    selectedProducts: new Set(),
    selectedSalesmen: new Set(),
    action: 'enable',
    prices: {},        // { [productId]: string }
    effectiveFrom: getIndiaDate(),
  });
  const [savingExceptions, setSavingExceptions] = useState(false);
  const [exProductSearch, setExProductSearch]   = useState('');
  const [exSpSearch, setExSpSearch]             = useState('');

  // ── Exception Manager (superadmin only) ──────────────────────────────────────
  // Enables or disables a globally-disabled product for a specific set of
  // salespeople without touching the global flag. Optionally sets prices too.
  const handleSaveExceptions = async () => {
    const productIds = Array.from(exceptionForm.selectedProducts);
    const spIds      = Array.from(exceptionForm.selectedSalesmen);
    if (!productIds.length) { notify('Select at least one product', 'warning'); return; }
    if (!spIds.length)       { notify('Select at least one salesperson', 'warning'); return; }

    const isEnabling = exceptionForm.action === 'enable';
    setSavingExceptions(true);
    notify('Applying exceptions…', 'loading');
    try {
      // Step 1: flip isEnabled per salesperson for each selected product
      await api.post('/salespeople/products/bulk-update', {
        salespersonIds: spIds,
        products: productIds.map(id => ({ productId: id, isEnabled: isEnabling })),
      });

      // Step 2: set prices if enabling and prices were entered
      if (isEnabling) {
        const pricesWithValues = productIds
          .filter(id => exceptionForm.prices[id] !== undefined && exceptionForm.prices[id] !== '' && parseFloat(exceptionForm.prices[id]) >= 0)
          .map(id => ({ productId: id, sellingPrice: parseFloat(exceptionForm.prices[id]) }));

        if (pricesWithValues.length > 0) {
          await api.post('/salespeople/bulk-update', {
            salespersonIds: spIds,
            productPrices:  pricesWithValues,
            effectiveFrom:  exceptionForm.effectiveFrom,
          });
        }
      }

      const priceCount = isEnabling
        ? productIds.filter(id => exceptionForm.prices[id] !== undefined && exceptionForm.prices[id] !== '').length
        : 0;

      notify(
        `${isEnabling ? 'Enabled' : 'Disabled'} ${productIds.length} product(s) for ${spIds.length} salesperson(s)` +
        (priceCount ? ` with ${priceCount} price(s) set` : ''),
        'success'
      );
      setShowExceptionModal(false);
      setExceptionForm({ selectedProducts: new Set(), selectedSalesmen: new Set(), action: 'enable', prices: {}, effectiveFrom: getIndiaDate() });
      setExProductSearch('');
      setExSpSearch('');
      fetchGlobal();
    } catch (err) {
      notify(err.response?.data?.error ?? 'Failed to apply exceptions', 'error');
    } finally {
      setSavingExceptions(false);
    }
  };

  return {
    showExceptionModal,
    setShowExceptionModal,
    exceptionForm,
    setExceptionForm,
    savingExceptions,
    exProductSearch,
    setExProductSearch,
    exSpSearch,
    setExSpSearch,
    handleSaveExceptions,
  };
}
