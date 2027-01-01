import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useBrandForm({ brands, setBrands, notify }) {
  // Modal state
  const modal = useDisclosure();
  const [editingBrand, setEditingBrand] = useState(null); // null = add mode
  const [formName, setFormName]         = useState('');
  const [copyFromId, setCopyFromId]     = useState(null);

  const openAdd = () => {
    setEditingBrand(null);
    setFormName('');
    setCopyFromId(null);
    modal.open();
  };

  const openEdit = (b) => {
    setEditingBrand(b);
    setFormName(b.name);
    setCopyFromId(null);
    modal.open();
  };

  const closeModal = () => {
    modal.close();
    setEditingBrand(null);
    setFormName('');
    setCopyFromId(null);
  };

  // ── Add / Rename brand ────────────────────────────────────────────────────
  const { mutate: saveBrand, loading: savingBrand } = useMutation(
    async ({ editingBrand: eb, name, copyFromId: cfId }) => {
      if (eb) {
        const original = brands.find(b => b.id === eb.id);
        if (name !== original?.name) {
          await api.put(`/brands/${eb.id}`, { name });
          setBrands(prev => prev.map(b => b.id === eb.id ? { ...b, name } : b));
          notify(`Brand renamed to "${name}"`, 'success');
        }
      } else {
        const res = await api.post('/brands', { name });
        const created = res.data.data;
        setBrands(prev => [...prev, created]);
        if (cfId) {
          try {
            const copyRes = await api.post(`/brands/${created.id}/copy-products`, { sourceBrandId: cfId });
            const { copiedProducts } = copyRes.data.data;
            notify(`Brand "${created.name}" added with ${copiedProducts} product${copiedProducts !== 1 ? 's' : ''} copied`, 'success');
          } catch {
            notify(`Brand "${created.name}" added, but product copy failed`, 'error');
          }
        } else {
          notify(`Brand "${created.name}" added`, 'success');
        }
      }
    },
    { onSuccess: closeModal }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = formName.trim();
    if (!name) return;
    saveBrand({ editingBrand, name, copyFromId });
  };

  return {
    modal,
    editingBrand,
    formName,
    setFormName,
    copyFromId,
    setCopyFromId,
    openAdd,
    openEdit,
    closeModal,
    savingBrand,
    handleSubmit,
  };
}
