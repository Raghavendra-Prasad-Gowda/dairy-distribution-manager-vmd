import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

// ── Sortable product row ───────────────────────────────────────────────────────
export function SortableProductRow({ product }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `prod-${product.id}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2"
    >
      <button
        {...attributes}
        {...listeners}
        style={{ touchAction: 'none' }}
        className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing p-0.5 flex-shrink-0"
      >
        <GripVertical size={14} />
      </button>
      <span className="flex-1 text-sm text-slate-700">{product.name}</span>
      <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full flex-shrink-0">
        {product.unitType === 'ml'
          ? `${product.unitSize ?? '?'}ml`
          : product.unitType === 'gram'
          ? `${product.unitSize ?? '?'}g`
          : 'piece'}
      </span>
    </div>
  );
}
