import api from '../../../api/axios';

// A product being enabled must carry a valid default price, even if the price itself did not change.
// Returns null (after saying why) when one has none.
function withDefaultPrices(products, globalProducts, notify) {
  for (const prod of products) {
    if (prod.isEnabled !== true) continue;
    const priceValue = prod.defaultPrice !== undefined
      ? prod.defaultPrice
      : globalProducts.find(p => p.productId === prod.productId)?.salespersonDefaultPrice;

    if (!priceValue || priceValue <= 0) {
      notify(`Set a valid default price for product before enabling`, 'error');
      return null;
    }
    prod.defaultPrice = priceValue;
  }
  return products;
}

export default function usePriceSaving({
  notify,
  setDirtyToggles,
  setPrices,
  globalProducts,
  dirtyGlobalPrices,
  setDirtyGlobal,
  setGlobalProducts,
  setDirtyGlobalPrices,
  isGlobal,
  dirtyGlobal,
  setSaving,
  fetchGlobal,
  dirtyToggles,
  selectedSpId,
  fetchPrices,
  activeBrandId,
}) {
  const handleToggle = (productId, currentEnabled, isGloballyDisabled) => {
    // Globally-disabled products can still be individually enabled for a specific
    // salesperson — this is how you opt in 3 salespeople without enabling globally.
    // Toggling ON for a globally-disabled product creates an exception row; the
    // "Global off" badge stays visible to remind the admin of the exception.
    const newValue = !currentEnabled;
    if (isGloballyDisabled && newValue) {
      notify('Enabling as exception — this product is still off globally for all other salespeople.', 'info');
    }
    setDirtyToggles(prev => ({ ...prev, [productId]: newValue }));
    setPrices(prev => prev.map(p => p.productId === productId ? { ...p, isEnabled: newValue } : p));
  };

  const handleGlobalToggle = (productId, currentEnabled) => {
    // Prevent enabling without a default price set
    if (!currentEnabled) {  // Trying to enable
      const product = globalProducts.find(p => p.productId === productId);
      const priceValue = dirtyGlobalPrices[productId] !== undefined
        ? dirtyGlobalPrices[productId]
        : product.salespersonDefaultPrice;

      if (!priceValue || priceValue <= 0) {
        notify('Set a default price before enabling this product', 'warning');
        return;
      }
    }

    const newValue = !currentEnabled;
    setDirtyGlobal(prev => ({ ...prev, [productId]: newValue }));
    setGlobalProducts(prev => prev.map(p => p.productId === productId ? { ...p, salespersonEnabled: newValue } : p));
  };

  const handleGlobalPriceChange = (productId, value) => {
    const price = value === '' ? null : parseFloat(value);
    setDirtyGlobalPrices(prev => ({ ...prev, [productId]: price }));
    setGlobalProducts(prev => prev.map(p =>
      p.productId === productId ? { ...p, salespersonDefaultPrice: price } : p
    ));
  };

  // The changed global settings to send, or null when there is nothing valid to save.
  const globalChanges = () => {
    const changedToggles = Object.keys(dirtyGlobal);
    const changedPrices = Object.keys(dirtyGlobalPrices);
    const allChanged = new Set([...changedToggles, ...changedPrices]);
    if (!allChanged.size) { notify('No changes to save', 'warning'); return null; }

    const productsToSave = Array.from(allChanged).map(id => {
      const obj = { productId: parseInt(id, 10) };
      if (changedToggles.includes(id)) obj.isEnabled = dirtyGlobal[id];
      if (changedPrices.includes(id)) obj.defaultPrice = dirtyGlobalPrices[id];
      return obj;
    });
    return withDefaultPrices(productsToSave, globalProducts, notify);
  };

  const saveGlobal = async () => {
    const productsToSave = globalChanges();
    if (!productsToSave) return;

    setSaving(true);
    notify('Saving global settings…', 'loading');
    try {
      await api.patch('/products/salesperson-global', {
        products: productsToSave
      });
      notify('Global settings saved', 'success');
      fetchGlobal();
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Per-person mode only bulk-saves enable/disable toggles; price edits go through the per-row pencil modal.
  const saveToggles = async () => {
    if (!Object.keys(dirtyToggles).length) { notify('No changes to save', 'warning'); return; }

    setSaving(true);
    notify('Saving…', 'loading');
    try {
      await api.post(`/salespeople/${selectedSpId}/products/bulk`, {
        products: Object.keys(dirtyToggles).map(id => ({
          productId: parseInt(id, 10),
          isEnabled: dirtyToggles[id],
        })),
      });
      notify('Saved successfully', 'success');
      fetchPrices();
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => (isGlobal ? saveGlobal() : saveToggles());

  const handleToggleAllGlobal = (enable) => {
    const brandItems = globalProducts.filter(p => p.brandId === activeBrandId);
    const updates = {};
    brandItems.forEach(p => { updates[p.productId] = enable; });
    setDirtyGlobal(prev => ({ ...prev, ...updates }));
    setGlobalProducts(prev => prev.map(p =>
      p.brandId === activeBrandId ? { ...p, salespersonEnabled: enable } : p
    ));
  };
  const brandGlobalItems  = globalProducts.filter(p => p.brandId === activeBrandId);
  const allBrandEnabled   = brandGlobalItems.length > 0 && brandGlobalItems.every(p => p.salespersonEnabled);
  const allBrandDisabled  = brandGlobalItems.length > 0 && brandGlobalItems.every(p => !p.salespersonEnabled);

  const hasDirty = isGlobal
    ? Object.keys(dirtyGlobal).length > 0 || Object.keys(dirtyGlobalPrices).length > 0
    : Object.keys(dirtyToggles).length > 0;

  return {
    handleToggle,
    handleGlobalToggle,
    handleGlobalPriceChange,
    handleSave,
    handleToggleAllGlobal,
    allBrandEnabled,
    allBrandDisabled,
    hasDirty,
  };
}
