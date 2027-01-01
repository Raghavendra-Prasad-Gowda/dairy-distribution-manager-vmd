import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

export function SortableSpRow({ sp }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: sp.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-3 py-2.5 select-none"
    >
      <button
        {...attributes}
        {...listeners}
        style={{ touchAction: 'none' }}
        className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing p-0.5"
      >
        <GripVertical size={16} />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate">{sp.name}</p>
        {sp.route && <p className="text-xs text-slate-400 truncate">{sp.route}</p>}
      </div>
      {!sp.isActive && <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex-shrink-0">Inactive</span>}
    </div>
  );
}
