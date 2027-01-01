import { useState } from 'react';
import api from '../../../api/axios';
import { fetchBalance } from './shared';

export default function useStockSave({
  activeRoute,
  notify,
  products,
  getInputVal,
  savedRouteIds,
  activeBrand,
  date,
  setData,
  setLedger,
  lockKey,
}) {
  const [saving, setSaving]                     = useState(false);

  // ─── Save ─────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!activeRoute) { notify('Select a route first.', 'warning'); return; }

    const items = products
      .map(p => ({
        productId: p.id,
        quantity:  parseFloat(getInputVal(p.id)) || 0,
        unitPrice: Number(p.costPrice),
      }))
      .filter(item => item.quantity > 0);

    if (!items.length && !savedRouteIds.has(activeRoute.id)) {
      notify('Enter at least one quantity before saving.', 'warning');
      return;
    }

    setSaving(true);
    try {
      await api.post('/stock-receipts/bulk', {
        brandId: activeBrand.id,
        date,
        items,
        routeId: activeRoute.id,
      });
      notify(`Route ${activeRoute.routeNumber} receipt saved!`, 'success');
      setData(prev => {
        const saved = new Set(prev.savedRouteIds);
        const dirty = new Set(prev.dirtyRouteIds);
        if (items.length) saved.add(activeRoute.id); else saved.delete(activeRoute.id);
        dirty.delete(activeRoute.id);
        return { ...prev, savedRouteIds: saved, dirtyRouteIds: dirty };
      });
      fetchBalance(activeBrand.id, date)
        .then(next => setLedger({ key: lockKey, balance: next }))
        .catch(() => {
          setLedger({ key: lockKey, balance: null });
          notify('Saved, but the balance could not be reloaded.', 'error');
        });
    } catch (e) {
      notify(e.response?.data?.error ?? 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return { saving, handleSave };
}
