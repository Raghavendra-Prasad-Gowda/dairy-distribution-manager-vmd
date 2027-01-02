import { buildDispatchStockSummary } from '../utils/salespersonProductStatement';
import PrintFrame from './print/PrintFrame';
import { useAutoPrint } from './print/useAutoPrint';
import { statementTotals } from './statementSheet/totals';
import SheetHeader from './statementSheet/SheetHeader';
import BalanceTable from './statementSheet/BalanceTable';
import DispatchTable from './statementSheet/DispatchTable';

/* The brand row's background comes from the --brand-color custom property set per row (getBrandHeaderHex),
   the same colour identity as the Dairy Settings' Brands list; #374151 only if that is somehow unset. */
const CSS = `
  .brand-row td { background: var(--brand-color, #374151); color: #fff; font-weight: 700;
                  font-size: 10px; border-color: #4b5563; }
  .cat-row td   { background: #f0f0f0 !important; font-weight: 700; color: #374151;
                  font-size: 9px; text-transform: uppercase; letter-spacing: 0.06em; border-color: #d1d5db; }
  .balance-owing td { background: #fef2f2 !important; }
  .balance-clear td { background: #f0fdf4 !important; }
  .balance-credit td { background: #f5f3ff !important; }
`;

function DispatchBody({ summary, labels }) {
  if (summary.brands.length === 0) {
    return <p style={{ padding: 12, color: '#6b7280' }}>No dispatch data for this period</p>;
  }
  return <DispatchTable summary={summary} labels={labels} />;
}

/**
 * The printed salesperson statement, shared by the admin's print page and the salesman's own, so a fix in one
 * is a fix in both. `labels` holds the wording that differs between them.
 */
export default function StatementSheet({ rows, error, type, from, to, who, labels }) {
  useAutoPrint(rows);

  const dispatch = type === 'dispatch';
  const totals = statementTotals(rows);
  const summary = dispatch ? buildDispatchStockSummary(rows ?? []) : null;

  return (
    <PrintFrame
      css={CSS}
      error={error}
      loading={!rows}
      header={(
        <SheetHeader
          dispatch={dispatch}
          summary={summary}
          totals={totals}
          labels={labels}
          who={who}
          dateLabel={from === to ? from : `${from} to ${to}`}
        />
      )}
    >
      {rows && dispatch && <DispatchBody summary={summary} labels={labels} />}
      {rows && type === 'balance' && <BalanceTable labels={labels} rows={rows} {...totals} />}
    </PrintFrame>
  );
}
