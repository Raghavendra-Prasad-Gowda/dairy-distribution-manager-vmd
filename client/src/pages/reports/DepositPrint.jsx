import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import PrintFrame from '../../components/print/PrintFrame';
import { useAutoPrint } from '../../components/print/useAutoPrint';
import DepositPrintHeader from './depositPrint/DepositPrintHeader';
import DepositPrintTable from './depositPrint/DepositPrintTable';

const CSS = `
  .date-row td { background: #374151 !important; color: #fff; font-weight: 700;
                 font-size: 10px; border-color: #4b5563; }
  .cat-row td  { background: #f0f0f0 !important; font-weight: 700; color: #374151;
                 font-size: 9px; text-transform: uppercase; letter-spacing: 0.06em; border-color: #d1d5db; }
`;

function DepositBody({ data, from, daysWithDeposit }) {
  if (!data) return null;
  const hasDeposits = data.openingDeposit > 0 || data.rows.some(r => r.dailyDeposit > 0);
  if (data.depositEnabled || hasDeposits) {
    return <DepositPrintTable data={data} from={from} daysWithDeposit={daysWithDeposit} />;
  }
  return <p style={{ padding: 12, color: '#b45309' }}>Deposit is not enabled for this brand.</p>;
}

export default function DepositPrint() {
  const [params] = useSearchParams();
  const from    = params.get('from') ?? '';
  const to      = params.get('to')   ?? '';
  const brandId = params.get('brandId') ?? '';

  const [data,  setData]  = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/reports/deposit-summary?brandId=${brandId}&from=${from}&to=${to}`)
      .then(r => setData(r.data.data))
      .catch(() => setError('Failed to load report'));
  }, [brandId, from, to]);
  useAutoPrint(data);

  const daysWithDeposit = data?.rows.filter(r => r.dailyDeposit > 0).length ?? 0;

  return (
    <PrintFrame
      css={CSS}
      error={error}
      loading={!data}
      header={(
        <DepositPrintHeader
          data={data}
          dateLabel={from === to ? from : `${from} to ${to}`}
          daysWithDeposit={daysWithDeposit}
        />
      )}
    >
      <DepositBody data={data} from={from} daysWithDeposit={daysWithDeposit} />
    </PrintFrame>
  );
}
