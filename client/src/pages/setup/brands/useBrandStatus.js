import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useBrandStatus({ setBrands, notify }) {
  const [confirmToggle, setConfirmToggle] = useState(null); // brand pending enable/disable
  const [confirmArchive, setConfirmArchive] = useState(null); // brand pending archive

  // ── Enable / Disable brand ────────────────────────────────────────────────
  const { mutate: handleToggleActive, loading: togglingBrand } = useMutation(
    (b) => api.put(`/brands/${b.id}`, { isActive: !b.isActive }),
    {
      onSuccess: (_res, b) => {
        const nextActive = !b.isActive;
        setBrands(prev => prev.map(x => x.id === b.id ? { ...x, isActive: nextActive } : x));
        notify(`Brand "${b.name}" ${nextActive ? 'enabled' : 'disabled'}`, 'success');
      },
    }
  );

  // ── Archive brand (permanent — no restore from UI) ────────────────────────
  const { mutate: handleArchive, loading: archivingBrand } = useMutation(
    (b) => api.put(`/brands/${b.id}`, { isArchived: true }),
    {
      onSuccess: (_res, b) => {
        setBrands(prev => prev.filter(x => x.id !== b.id));
        notify(`Brand "${b.name}" archived`, 'success');
      },
    }
  );

  return {
    confirmToggle,
    setConfirmToggle,
    confirmArchive,
    setConfirmArchive,
    handleToggleActive,
    togglingBrand,
    handleArchive,
    archivingBrand,
  };
}
