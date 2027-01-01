import { AlertTriangle } from 'lucide-react';

export default function TopUpWarning({
  warning,
}) {
  return (
    <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 mb-3">
      <AlertTriangle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
      <p className="text-[11px] text-amber-800 leading-relaxed">
        {warning ?? (
          <>
            A top-up <strong>increases</strong> what the salesman owes — use it to load old dues
            from before the app. It is not a collection. The salesman will see this entry with
            your username in their My Balance.
          </>
        )}
      </p>
    </div>
  );
}
