import { getIndiaDate } from '../../../utils/dateUtils';

export const ITEMS_PER_PAGE = 10;

export function fmtPriceDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
  const time = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  return { date, time };
}

// One list for ml and gram. 425, 440, 475, 950 and 10000 came from Godrej Jersey's 04 Nov 2026 price revision
// (475 ml milk, 425 g / 440 g / 950 g curd pouches, 10 kg bucket).
export const UNIT_SIZES = [8, 10, 12, 20, 25, 30, 50, 75, 100, 140, 160, 180, 200, 210, 225, 250, 400, 425, 440, 450, 475, 490, 500, 950, 1000, 2000, 5000, 10000, 15000];

// An existing product may carry a size that is not in the list; keep it selectable so editing never blanks it.
export function sizeOptions(current) {
  const n = parseInt(current, 10);
  return Number.isInteger(n) && n > 0 && !UNIT_SIZES.includes(n) ? [...UNIT_SIZES, n].sort((a, b) => a - b) : UNIT_SIZES;
}

export const EMPTY_FORM = { name: '', categoryId: '', unitType: 'ml', unitSize: '500', containerType: '', unitsPerContainer: '', costPrice: '', sellingPrice: '', effectiveFrom: getIndiaDate(), depositEnabled: false };
