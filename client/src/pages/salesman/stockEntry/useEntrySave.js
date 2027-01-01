import { useState } from 'react';
import api from '../../../api/axios';
import { fetchBalance } from './format';
import { dispatchItems } from './totals';

export default function useEntrySave({ date, salespersonId, setData, setLedger, products, qty, dispatch, notify }) {
  const [saving, setSaving]           = useState(false);
  const [submitting, setSubmitting]   = useState(false);

  // ─── Refresh after save/submit ────────────────────────────────────────────
  async function refreshState() {
    const [dispatchRes, next] = await Promise.all([
      api.get(`/dispatches?date=${date}`),
      fetchBalance(salespersonId, date),
    ]);
    setData(prev => ({ ...prev, dispatch: dispatchRes.data.data?.[0] ?? null }));
    setLedger({ date, balance: next });
  }

  // ─── Save / Submit ─────────────────────────────────────────────────────────
  const handleSave = async () => {
    const items = dispatchItems(products, qty);

    if (!items.length && !dispatch) {
      notify('Enter at least one quantity before saving.', 'warning');
      return;
    }
    const isClear = items.length === 0 && dispatch;
    setSaving(true);
    notify(isClear ? 'Clearing stock entry…' : 'Saving draft…', 'loading');
    try {
      await api.post('/dispatches', { dispatchDate: date, items });
      notify(isClear ? 'Stock entry cleared.' : 'Stock entry saved as draft.', 'success');
      await refreshState();
    } catch (e) {
      notify(e.response?.data?.error ?? 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndSubmit = async () => {
    const items = dispatchItems(products, qty);

    if (!items.length) { notify('Enter at least one quantity before submitting.', 'warning'); return; }
    setSubmitting(true);
    notify('Submitting stock entry…', 'loading');
    try {
      const saveRes = await api.post('/dispatches', { dispatchDate: date, items });
      const savedId = saveRes.data.data?.id ?? dispatch?.id;
      if (savedId) await api.patch(`/dispatches/${savedId}/submit`);
      notify('Stock entry submitted and locked.', 'success');
      await refreshState();
    } catch (e) {
      notify(e.response?.data?.error ?? 'Submit failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return { saving, submitting, handleSave, handleSaveAndSubmit };
}
