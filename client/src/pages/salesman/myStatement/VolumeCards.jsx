import { Box, Droplet } from 'lucide-react';
import { formatLitres } from './format';
import { formatQty } from '../../../utils/format';

export default function VolumeCards({
  rows,
  totalCrates,
  totalLitres,
}) {
  return (
    rows.length > 0 && (totalCrates > 0 || totalLitres > 0) && (
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl shadow-sm p-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-widest text-amber-700/70 mb-1 flex items-center justify-center gap-1">
            <Box size={11} /> Total Crates
          </p>
          <p className="text-sm font-bold text-amber-700 tabular-nums leading-tight">
            {formatQty(totalCrates)}
          </p>
        </div>
        <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl shadow-sm p-3 text-center">
          <p className="text-[9px] font-bold uppercase tracking-widest text-sky-700/70 mb-1 flex items-center justify-center gap-1">
            <Droplet size={11} /> Total Litres
          </p>
          <p className="text-sm font-bold text-sky-700 tabular-nums leading-tight">
            {formatLitres(totalLitres)}
          </p>
        </div>
      </div>
    )
  );
}
