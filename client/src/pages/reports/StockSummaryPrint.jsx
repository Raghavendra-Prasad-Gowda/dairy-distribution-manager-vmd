import { useMemo } from 'react';
import BrandedLoader from '../../components/ui/BrandedLoader';
import { useSearchParams } from 'react-router-dom';
import { formatCurrency, getIndiaDateTimeStr } from '../../utils/dateUtils';
import { } from './stockSummaryPrint/format';
import PrintTable from './stockSummaryPrint/PrintTable';
import usePrintData from './stockSummaryPrint/usePrintData';
import { buildPrintSummary } from './stockSummaryPrint/totals';

const BUSINESS = 'Vikas Milk Dairy';

export default function StockSummaryPrint() {
  const [params] = useSearchParams();
  const from    = params.get('from')    ?? '';
  const to      = params.get('to')      ?? '';
  const brandId = params.get('brandId') ?? '';
  const routeId = params.get('routeId') ?? '';

  const { data, error } = usePrintData({ brandId, routeId, from, to });

  const productSummary = useMemo(() => buildPrintSummary(data), [data]);

  const grandTotalCrates = productSummary.reduce((s, b) => s + b.totalCrates, 0);
  const grandTotalKgs = productSummary.some(b => b.totalKgs != null)
    ? productSummary.reduce((s, b) => s + (b.totalKgs ?? 0), 0)
    : null;
  const dateLabel = from === to ? from : `${from} to ${to}`;
  const printedAt = getIndiaDateTimeStr();

  return (
    <>
      <style>{`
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
        /* background comes from the --brand-color custom property set per
           row (getBrandHeaderHex) — same brand color identity as Dairy
           Settings' Brands list; #374151 only if that's somehow unset. */
        .brand-row td { background: var(--brand-color, #374151); color: #fff; font-weight: 700;
                        font-size: 10px; border-color: #4b5563; }
        .cat-row td   { background: #f0f0f0 !important; font-weight: 700; color: #374151;
                        font-size: 9px; text-transform: uppercase; letter-spacing: 0.06em; border-color: #d1d5db; }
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
      `}</style>

      <button className="no-print print-btn" onClick={() => window.print()}>Print / Save PDF</button>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '28px 24px' }}>

        {/* Header */}
        <div className="header">
          <div>
            <div className="title">Stock Summary Report</div>
            <div className="sub">{BUSINESS}</div>
            <div className="sub">{dateLabel}</div>
            {routeId && params.get('routeNumber') && (
              <div className="sub" style={{ fontWeight: 600, color: '#059669' }}>
                Route: {params.get('routeNumber')}
              </div>
            )}
          </div>
          <div className="meta">
            <div>Total Received: <strong>{formatCurrency(data?.grandTotalReceived ?? 0)}</strong></div>
            <div>Total Dispatched: <strong>{formatCurrency(data?.grandTotalDispatched ?? 0)}</strong></div>
            <div>Net: <strong>{formatCurrency((data?.grandTotalReceived ?? 0) - (data?.grandTotalDispatched ?? 0))}</strong></div>
          </div>
        </div>
        <hr />

        {error && <p style={{ color: 'red', padding: 12 }}>{error}</p>}
        {!data && !error && <BrandedLoader size="sm" hideBrand />}

        {data && (
          <PrintTable
            productSummary={productSummary}
            grandTotalKgs={grandTotalKgs}
            grandTotalCrates={grandTotalCrates}
            data={data}
          />
        )}

        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#9ca3af' }}>
          <span>{window.location.hostname}</span>
          <span>Printed: {printedAt}</span>
        </div>
      </div>
    </>
  );
}
