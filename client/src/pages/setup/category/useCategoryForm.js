import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useCategoryForm({ activeBrandId, notify, fetchCategories, activeBrand }) {
  const modal = useDisclosure();
  const [editingCat, setEditingCat]   = useState(null);
  const [formName, setFormName]       = useState('');
  const [deposit, setDeposit] = useState(false);

  const { mutate: saveCategory, loading: savingCategory } = useMutation(
    ({ isEdit, id, name, depositEnabled }) =>
      isEdit ? api.put(`/categories/${id}`, { name, depositEnabled }) : api.post('/categories', { brandId: activeBrandId, name }),
    {
      onSuccess: (_res, { isEdit }) => {
        notify(isEdit ? 'Category updated' : 'Category added', 'success');
        closeModal();
        fetchCategories();
      },
    }
  );
  const openAdd = () => { setEditingCat(null); setFormName(''); modal.open(); };
  const openEdit = (cat) => { setEditingCat(cat); setFormName(cat.name); setDeposit(!!cat.depositEnabled); modal.open(); };
  const closeModal = () => { modal.close(); setEditingCat(null); setFormName(''); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formName.trim()) return;
    saveCategory({
      isEdit: !!editingCat, id: editingCat?.id, name: formName.trim(),
      ...(editingCat && activeBrand?.depositEnabled ? { depositEnabled: deposit } : {}),
    });
  };

  return {
    modal,
    editingCat,
    formName,
    setFormName,
    deposit,
    setDeposit,
    savingCategory,
    openAdd,
    openEdit,
    closeModal,
    handleSubmit,
  };
}
