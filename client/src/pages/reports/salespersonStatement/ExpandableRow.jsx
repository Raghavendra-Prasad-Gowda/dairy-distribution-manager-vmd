import React from 'react';
import { RowSummary } from './RowSummary';
import { RowDetail } from './RowDetail';

export function ExpandableRow({ row, open, onToggle, showTopUp }) {
  const hasDetail = [row.items, row.payments, row.topUps].some(list => list?.length > 0);
  return (
    <React.Fragment>
      <RowSummary row={row} open={open} onToggle={onToggle} showTopUp={showTopUp} />
      {open && hasDetail && <RowDetail row={row} showTopUp={showTopUp} />}
    </React.Fragment>
  );
}
