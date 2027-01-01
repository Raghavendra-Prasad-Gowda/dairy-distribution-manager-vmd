import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useDairyPaymentMutations({ activeBrandId, fetchAll, setDeleteId }) {
  const { mutate: recordPayment, loading: saving } = useMutation(
    (formData) => api.post('/dairy-payments', { ...formData, brandId: activeBrandId }),
    { successMessage: 'Payment recorded successfully', onSuccess: fetchAll }
  );

  const { mutate: deletePayment, loading: deleting } = useMutation(
    (id) => api.delete(`/dairy-payments/${id}`),
    { successMessage: 'Payment deleted', onSuccess: () => { setDeleteId(null); fetchAll(); } }
  );

  return { recordPayment, saving, deletePayment, deleting };
}
