import { useState } from 'react';
import api from '../../../api/axios';

export default function useDayFinalizing({ fetchData }) {
  const [finalizeLoading, setFinalizeLoading]     = useState(false);
  const [finalizeConfirm, setFinalizeConfirm]     = useState(false);
  const [unfinalizeLoading, setUnfinalizeLoading] = useState(false);
  const [unfinalizeConfirm, setUnfinalizeConfirm] = useState(false);

  async function confirmFinalizeDay() {
    setFinalizeConfirm(false);
    setFinalizeLoading(true);
    try {
      await api.post('/dispatches/finalize-day');
      await fetchData();
    } catch {
      // fetchData will reset state
    } finally {
      setFinalizeLoading(false);
    }
  }

  async function confirmUnfinalizeDay() {
    setUnfinalizeConfirm(false);
    setUnfinalizeLoading(true);
    try {
      await api.delete('/dispatches/finalize-day');
      await fetchData();
    } catch {
      // fetchData will reset state
    } finally {
      setUnfinalizeLoading(false);
    }
  }

  return {
    finalizeLoading,
    finalizeConfirm,
    setFinalizeConfirm,
    unfinalizeLoading,
    unfinalizeConfirm,
    setUnfinalizeConfirm,
    confirmFinalizeDay,
    confirmUnfinalizeDay,
  };
}
