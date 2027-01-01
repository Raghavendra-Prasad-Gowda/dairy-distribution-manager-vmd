import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useRecordCollection({ selectedSpId, today, setData, refreshAllBalances }) {
  // Record collection — fetches updated data manually (not via fetchDetail) so
  // `loading` never flips true, keeping the panel visible instead of flashing
  // the full-panel BrandedLoader after every payment.
  const { mutate: recordCollection, loading: saving } = useMutation(
    (formData) => api.post('/salesperson-payments', { ...formData, salespersonId: Number(selectedSpId) }),
    {
      successMessage: 'Collection recorded successfully',
      onSuccess: async () => {
        const [balRes, pmtRes] = await Promise.all([
          api.get(`/salesperson-balance/${selectedSpId}?date=${today}`),
          api.get(`/salesperson-payments?salespersonId=${selectedSpId}`),
        ]);
        setData({ balance: balRes.data.data, payments: pmtRes.data.data ?? [] });
        await refreshAllBalances();
      },
    }
  );

  return { recordCollection, saving };
}
