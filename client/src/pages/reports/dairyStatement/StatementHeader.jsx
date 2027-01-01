import { FileText } from 'lucide-react';

export default function StatementHeader({
  inShell,
}) {
  return (
    !inShell && (
      <div className="flex items-center gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0">
        <FileText size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">Dairy Statement</h1>
          <p className="text-emerald-300 text-xs">Account statement per dairy brand</p>
        </div>
      </div>
    )
  );
}
