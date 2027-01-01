import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableSpRow } from './SortableSpRow';

export default function ReorderPanel({
  reorderMode,
  sensors,
  handleDragEnd,
  reorderList,
}) {
  return (
    reorderMode && (
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <p className="text-xs text-slate-500 mb-3">Drag rows to set the order. This affects all tables, dropdowns, and reports.</p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={reorderList.map(s => s.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-1.5">
              {reorderList.map(sp => <SortableSpRow key={sp.id} sp={sp} />)}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    )
  );
}
