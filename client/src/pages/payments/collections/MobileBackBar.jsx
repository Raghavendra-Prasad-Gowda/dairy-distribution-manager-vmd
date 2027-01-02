import { ChevronLeft } from 'lucide-react';
import Button from '../../../components/ui/Button';

export default function MobileBackBar({ name, onBack }) {
  return (
    <div className="md:hidden flex items-center gap-2 px-4 py-2 bg-white border-b border-slate-200 flex-shrink-0">
      <Button variant="ghost" size="sm" icon={ChevronLeft} onClick={onBack}>Back</Button>
      <span className="text-sm font-bold text-slate-800 truncate">{name}</span>
    </div>
  );
}
