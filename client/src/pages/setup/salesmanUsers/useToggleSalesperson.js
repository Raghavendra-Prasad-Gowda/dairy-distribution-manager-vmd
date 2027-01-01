import { useState } from 'react';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useToggleSalesperson({ setSalespeople, notify }) {
  const [confirmToggle, setConfirmToggle]   = useState(null); // salesperson pending enable/disable

  const { mutate: toggleActive } = useMutation(
    (sp) => api.put(`/salespeople/${sp.id}`, { isActive: !sp.isActive }),
    {
      onSuccess: (_res, sp) => {
        setSalespeople(prev => prev.map(s => s.id === sp.id ? { ...s, isActive: !s.isActive } : s));
        notify(sp.isActive ? 'Salesperson deactivated' : 'Salesperson activated', 'success');
      },
    }
  );

  const handleToggleActive = (sp) => {
    notify(sp.isActive ? 'Deactivating salesperson…' : 'Activating salesperson…', 'loading');
    toggleActive(sp);
  };
  const confirmToggleActive = (sp) => setConfirmToggle(sp);

  return { confirmToggle, setConfirmToggle, handleToggleActive, confirmToggleActive };
}
