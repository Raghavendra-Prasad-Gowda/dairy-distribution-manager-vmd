import React from 'react';
import { RowSummary } from '../../../components/statement/RowSummary';
import { RowDetail } from './RowDetail';

function visibleReceiptsOf(row, routeId) {
  return routeId ? (row.receipts ?? []).filter(r => String(r.routeId) === String(routeId)) : row.receipts;
}

export function ExpandableRow({ row, open, onToggle, selectedRouteId, showTopUp }) {
  const visibleReceipts = visibleReceiptsOf(row, selectedRouteId);
  const hasDetail = [visibleReceipts, row.payments, row.topUps].some(list => list?.length > 0);
  const billDisplay = selectedRouteId
    ? visibleReceipts.reduce((s, r) => s + r.amount, 0)
    : row.stockValue + (row.depositValue ?? 0);
  return (
    <React.Fragment>
      <RowSummary
        row={row}
        open={open}
        onToggle={onToggle}
        bill={billDisplay}
        routeOnly={Boolean(selectedRouteId)}
        showTopUp={showTopUp}
      />
      {open && hasDetail && (
        <RowDetail row={row} receipts={visibleReceipts} routeOnly={Boolean(selectedRouteId)} showTopUp={showTopUp} />
      )}
    </React.Fragment>
  );
}
