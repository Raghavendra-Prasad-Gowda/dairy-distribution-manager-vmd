import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PrintFrame from '../../components/print/PrintFrame';
import PrintTable from './stockSummaryPrint/PrintTable';
import PrintHeader from './stockSummaryPrint/PrintHeader';
import usePrintData from './stockSummaryPrint/usePrintData';
import { buildPrintSummary, grandTotals } from './stockSummaryPrint/totals';

/* The brand row's background comes from the --brand-color custom property set per row (getBrandHeaderHex),
   the same colour identity as the Dairy Settings' Brands list; #374151 only if that is somehow unset. */
const CSS = `
  .brand-row td { background: var(--brand-color, #374151); color: #fff; font-weight: 700;
                  font-size: 10px; border-color: #4b5563; }
  .cat-row td   { background: #f0f0f0 !important; font-weight: 700; color: #374151;
                  font-size: 9px; text-transform: uppercase; letter-spacing: 0.06em; border-color: #d1d5db; }
`;

const PARAMS = ['from', 'to', 'brandId', 'routeId', 'routeNumber'];

export default function StockSummaryPrint() {
  const [params] = useSearchParams();
  const [from, to, brandId, routeId, routeNumber] = PARAMS.map(name => params.get(name) ?? '');

  const { data, error } = usePrintData({ brandId, routeId, from, to });

  const productSummary = useMemo(() => buildPrintSummary(data), [data]);
  const { grandTotalCrates, grandTotalKgs } = grandTotals(productSummary);

  return (
    <PrintFrame
      css={CSS}
      error={error}
      loading={!data}
      header={(
        <PrintHeader
          data={data}
          dateLabel={from === to ? from : `${from} to ${to}`}
          routeNumber={routeId ? routeNumber : ''}
        />
      )}
    >
      {data && (
        <PrintTable
          productSummary={productSummary}
          grandTotalKgs={grandTotalKgs}
          grandTotalCrates={grandTotalCrates}
          data={data}
        />
      )}
    </PrintFrame>
  );
}
