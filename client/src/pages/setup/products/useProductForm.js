import { useDisclosure } from '../../../hooks/useDisclosure';
import { useState } from 'react';
import { EMPTY_FORM } from './form';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';
import { getIndiaDate } from '../../../utils/dateUtils';

export default function useProductForm({ activeBrandId, notify, fetchAll, categories, activeBrand }) {
  const modal = useDisclosure();
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);

  // ── Mutations ─────────────────────────────────────────────────────────────────
  const { mutate: saveProduct, loading: savingProduct } = useMutation(
    ({ isEdit, id, payload }) =>
      isEdit ? api.put(`/products/${id}`, payload) : api.post('/products', { brandId: activeBrandId, ...payload }),
    {
      onSuccess: (_res, { isEdit }) => {
        notify(isEdit ? 'Product updated' : 'Product added', 'success');
        closeModal();
        fetchAll();
      },
    }
  );

  // ── Modal ─────────────────────────────────────────────────────────────────────
  const openAdd = () => { setEditingProduct(null); setForm({ ...EMPTY_FORM, effectiveFrom: getIndiaDate() }); modal.open(); };

  const openEdit = (p) => {
    const cat = categories.find(c => c.name === p.category);
    setEditingProduct(p);
    // Effective date defaults to today — past dates are blocked by min, and
    // pre-filling with the existing (possibly-old) effective date would just
    // bounce off the picker's min constraint.
    setForm({ name: p.name, categoryId: cat?.id ?? '', unitType: p.unitType ?? 'piece', unitSize: p.unitSize ?? '', containerType: p.containerType ?? '', unitsPerContainer: p.unitsPerContainer ?? '', costPrice: Number(p.costPrice), sellingPrice: Number(p.sellingPrice), effectiveFrom: getIndiaDate(), depositEnabled: !!p.depositEnabled });
    modal.open();
  };
  const closeModal = () => { modal.close(); setEditingProduct(null); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const categoryName = categories.find(c => c.id === Number(form.categoryId))?.name ?? null;
    const payload = {
      name:              form.name.trim(),
      category:          categoryName,
      unitType:          form.unitType || 'piece',
      unitSize:          form.unitType !== 'piece' && form.unitSize ? parseInt(form.unitSize, 10) : null,
      containerType:     form.containerType || null,
      unitsPerContainer: form.containerType && form.unitsPerContainer ? parseInt(form.unitsPerContainer, 10) : null,
      costPrice:         parseFloat(form.costPrice) || 0,
      sellingPrice:      parseFloat(form.sellingPrice) || 0,
      ...(form.effectiveFrom ? { effectiveFrom: form.effectiveFrom, sellingPriceEffectiveFrom: form.effectiveFrom } : {}),
    };
    if (editingProduct && depositApplies) payload.depositEnabled = form.depositEnabled;
    saveProduct({ isEdit: !!editingProduct, id: editingProduct?.id, payload });
  };

  // Mirrors the server's depositRules.js: only crate-packed ml/gram products can ever charge one.
  const depositApplies = !!activeBrand?.depositEnabled && form.unitType !== 'piece'
    && !!form.unitSize && form.containerType === 'crate';

  return {
    modal,
    editingProduct,
    form,
    setForm,
    savingProduct,
    openAdd,
    openEdit,
    closeModal,
    handleSubmit,
    depositApplies,
  };
}
