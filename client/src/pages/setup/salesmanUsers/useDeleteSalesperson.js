import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useDeleteSalesperson({ loadSalespeople, notify, salespeople }) {
  const deleteModal = useDisclosure();
  const [deletingSpId, setDeletingSpId]     = useState(null);

  const openDeleteConfirm = (sp) => {
    setDeletingSpId(sp.id);
    deleteModal.open();
  };

  const { mutate: deleteSalesperson, loading: deleting } = useMutation(
    (id) => api.delete(`/salespeople/${id}`),
    {
      successMessage: 'Salesperson deleted',
      onSuccess: () => { deleteModal.close(); setDeletingSpId(null); loadSalespeople(); },
    }
  );

  const handleDelete = () => {
    notify('Deleting salesperson…', 'loading');
    deleteSalesperson(deletingSpId);
  };
  const deletingSp = salespeople.find(s => s.id === deletingSpId);

  return {
    deleteModal,
    setDeletingSpId,
    openDeleteConfirm,
    deleting,
    handleDelete,
    deletingSp,
  };
}
