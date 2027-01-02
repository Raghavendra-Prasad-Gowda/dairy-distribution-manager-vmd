import { Plus, Navigation } from 'lucide-react';
import PageHeader from '../../../components/PageHeader';

export default function RouteHeading({ onAdd }) {
  return (
    <PageHeader icon={Navigation} title="Route Setup" subtitle="Manage delivery route numbers per brand">
      <button onClick={onAdd} className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-50 px-3 py-1.5 rounded-lg transition flex-shrink-0">
        <Plus size={14} /> Add Route
      </button>
    </PageHeader>
  );
}
