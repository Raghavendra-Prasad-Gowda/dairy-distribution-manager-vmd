import { useState } from 'react';
import { getIndiaDate } from '../../../utils/dateUtils';
import api from '../../../api/axios';

export default function usePriceEdit({ notify, selectedSpId, fetchPrices }) {
  // Per-row price edit modal
  const [editingPrice, setEditingPrice]     = useState(null); // { productId, productName, currentPrice }
  const [priceForm, setPriceForm]           = useState({ sellingPrice: '', effectiveFrom: getIndiaDate() });
  const [savingPrice, setSavingPrice]       = useState(false);

  // Price history modal
  const [showPriceHistory, setShowPriceHistory] = useState(false);

  // ── Per-row price edit ────────────────────────────────────────────────────────
  function openPriceEdit(p) {
    setEditingPrice({
      productId:             p.productId,
      productName:           p.productName,
      brandName:             p.brandName,
      category:              p.category,
      currentPrice:          p.sellingPrice,
      currentEffective:      p.effectiveFrom,
      upcomingPrice:         p.upcomingSellingPrice,
      upcomingEffective:     p.upcomingEffectiveFrom,
      dairyCostPrice:        p.dairyCostPrice,
      dairySellingPrice:     p.dairySellingPrice,
      unitType:              p.unitType,
      unitSize:              p.unitSize,
      containerType:         p.containerType,
      unitsPerContainer:     p.unitsPerContainer,
    });
    setPriceForm({
      sellingPrice: p.sellingPrice != null ? String(p.sellingPrice) : '',
      effectiveFrom: getIndiaDate(),
    });
  }

  function closePriceEdit() {
    setEditingPrice(null);
    setSavingPrice(false);
  }

  async function handleSavePrice(e) {
    e.preventDefault();
    const price = parseFloat(priceForm.sellingPrice);
    if (!(price >= 0)) { notify('Enter a valid price', 'warning'); return; }
    setSavingPrice(true);
    notify('Updating price…', 'loading');
    try {
      await api.post(`/salespeople/${selectedSpId}/prices/bulk`, {
        effectiveFrom: priceForm.effectiveFrom,
        prices: [{ productId: editingPrice.productId, sellingPrice: price, effectiveFrom: priceForm.effectiveFrom }],
      });
      notify('Price updated', 'success');
      closePriceEdit();
      fetchPrices();
    } catch (err) {
      notify(err.response?.data?.error ?? 'Failed to save price', 'error');
      setSavingPrice(false);
    }
  }

  return {
    editingPrice,
    priceForm,
    setPriceForm,
    savingPrice,
    showPriceHistory,
    setShowPriceHistory,
    openPriceEdit,
    closePriceEdit,
    handleSavePrice,
  };
}
