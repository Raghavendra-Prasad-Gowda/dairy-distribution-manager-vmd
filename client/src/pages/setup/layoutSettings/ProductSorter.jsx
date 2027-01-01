import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableProductRow } from './SortableProductRow';

export default function ProductSorter({
  sensors,
  handleProductDragEnd,
  catProducts,
}) {
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleProductDragEnd}>
      <SortableContext
        items={catProducts.map(p => `prod-${p.id}`)}
        strategy={verticalListSortingStrategy}
      >
        {catProducts.map(p => (
          <SortableProductRow
            key={p.id}
            product={p}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
}
