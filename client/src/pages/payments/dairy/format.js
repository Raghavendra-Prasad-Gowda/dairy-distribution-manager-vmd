// Matches the cycling palette used in StockReceipt for route pills
export const ROUTE_COLORS = [
  { bg: 'bg-sky-100',     text: 'text-sky-700',     dot: 'bg-sky-400'     },
  { bg: 'bg-violet-100',  text: 'text-violet-700',  dot: 'bg-violet-400'  },
  { bg: 'bg-amber-100',   text: 'text-amber-700',   dot: 'bg-amber-400'   },
  { bg: 'bg-rose-100',    text: 'text-rose-700',    dot: 'bg-rose-400'    },
  { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-400' },
];

export const MODE_COLORS = {
  Cash:   'bg-emerald-100 text-emerald-700',
  UPI:    'bg-blue-100   text-blue-700',
  NEFT:   'bg-violet-100 text-violet-700',
  RTGS:   'bg-amber-100  text-amber-700',
  Cheque: 'bg-orange-100 text-orange-700',
  // Not a payment — admin-loaded dues, which ADD to what the dairy owes.
  // Distinct from a real payment mode so it's never mistaken for one.
  // (Deposit top-ups are a separate ledger now — see the Deposit report tab.)
  'Top-up': 'bg-amber-100 text-amber-800',
};
