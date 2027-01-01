import { getInitials } from './format';

export default function SelectedSalesperson({
  selectedSpObj,
}) {
  return (
    selectedSpObj && (
      <div className="flex items-center gap-2.5 px-5 py-3 bg-emerald-700">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {getInitials(selectedSpObj.name)}
        </div>
        <div>
          <p className="font-bold text-sm text-white leading-tight">{selectedSpObj.name}</p>
          {selectedSpObj.route && <p className="text-emerald-300 text-[11px] leading-tight">{selectedSpObj.route}</p>}
        </div>
      </div>
    )
  );
}
