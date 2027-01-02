import { useSearchParams } from 'react-router-dom';
import PrintFrame from '../../components/print/PrintFrame';
import { useAutoPrint } from '../../components/print/useAutoPrint';
import { useDairyPrintData } from './dairyStatementPrint/useDairyPrintData';
import { printTotals } from './dairyStatementPrint/totals';
import Header from './dairyStatementPrint/Header';
import Table from './dairyStatementPrint/Table';

const CSS = `
  .balance-owing td { background: #fef2f2 !important; }
  .balance-clear td { background: #f0fdf4 !important; }
`;

const PARAMS = ['from', 'to', 'brandId', 'routeNumber', 'routeId'];

export default function DairyStatementPrint() {
  const [params] = useSearchParams();
  const [from, to, brandId, routeNumber, routeId] = PARAMS.map(name => params.get(name) ?? '');

  const { rows, brand, error } = useDairyPrintData({ brandId, from, to });
  useAutoPrint(rows);

  const totals = printTotals(rows, routeId);
  const routeOnly = Boolean(routeId);

  return (
    <PrintFrame
      css={CSS}
      error={error}
      loading={!rows}
      header={(
        <Header
          brand={brand}
          dateLabel={from === to ? from : `${from} to ${to}`}
          routeNumber={routeNumber}
          routeOnly={routeOnly}
          totals={totals}
        />
      )}
    >
      {rows && <Table routeOnly={routeOnly} totals={totals} />}
    </PrintFrame>
  );
}
