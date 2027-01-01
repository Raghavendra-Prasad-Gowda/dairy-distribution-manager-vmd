import { useState } from 'react';
import { useSensors, useSensor, PointerSensor } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useMutation } from '../../../hooks/useMutation';
import api from '../../../api/axios';

export default function useReorder({ salespeople, loadSalespeople, notify }) {
  const [reorderMode, setReorderMode]       = useState(false);
  const [reorderList, setReorderList]       = useState([]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const enterReorderMode = () => {
    setReorderList([...salespeople]);
    setReorderMode(true);
  };

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    setReorderList(prev => {
      const from = prev.findIndex(s => s.id === active.id);
      const to   = prev.findIndex(s => s.id === over.id);
      return arrayMove(prev, from, to);
    });
  };

  const { mutate: saveOrder, loading: savingOrder } = useMutation(
    (list) => api.put('/salespeople/reorder', list.map((sp, i) => ({ id: sp.id, displayOrder: i }))),
    {
      successMessage: 'Display order saved',
      onSuccess: () => { setReorderMode(false); loadSalespeople(); },
    }
  );

  const handleSaveOrder = () => {
    notify('Saving display order…', 'loading');
    saveOrder(reorderList);
  };

  return {
    reorderMode,
    setReorderMode,
    reorderList,
    sensors,
    enterReorderMode,
    handleDragEnd,
    savingOrder,
    handleSaveOrder,
  };
}
