/** Styles shared by the printed reports; each report adds its own row classes. */
export const PRINT_BASE_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #000; background: #fff; }
  @media print {
    @page { margin: 12mm 14mm; size: A4 portrait; }
    body { font-size: 9.5px; }
    .no-print { display: none !important; }
  }
  table { width: 100%; border-collapse: collapse; }
  th { background: #f3f4f6; font-size: 9px; font-weight: 700; text-transform: uppercase;
       letter-spacing: 0.05em; padding: 6px 8px; border: 1px solid #d1d5db; }
  td { padding: 5px 8px; border: 1px solid #e5e7eb; vertical-align: middle; }
  tr:nth-child(even) td { background: #f9fafb; }
  .total-row td { background: #1e293b !important; color: #fff; font-weight: 700; border-color: #334155; }
  .right { text-align: right; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
  .title  { font-size: 16px; font-weight: 700; margin-bottom: 2px; }
  .sub    { font-size: 11px; color: #6b7280; }
  .meta   { text-align: right; font-size: 11px; line-height: 1.7; }
  .meta strong { font-weight: 700; }
  hr { border: none; border-top: 1px solid #e5e7eb; margin: 12px 0; }
  .print-btn { position: fixed; top: 12px; right: 16px; background: #059669; color: #fff;
               border: none; border-radius: 8px; padding: 8px 16px; font-size: 13px;
               font-weight: 600; cursor: pointer; }
  .print-btn:hover { background: #047857; }
`;
