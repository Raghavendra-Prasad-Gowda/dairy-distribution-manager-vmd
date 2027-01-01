import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios';
import StatementSheet from '../../components/StatementSheet';

const LABELS = {
  title: 'Salesperson Statement',
  dispatchTitle: 'Dispatch Stock Summary',
  givenTotal: 'Total Given',
  collectedTotal: 'Total Collected',
  closing: 'Closing Balance',
  given: 'Given',
  collected: 'Collected',
  due: 'Due',
  dispatchTotalRow: 'GRAND TOTAL',
};

export default function SalespersonStatementPrint() {
  const [params]     = useSearchParams();
  const from         = params.get('from')         ?? '';
  const to           = params.get('to')           ?? '';
  const salespersonId = params.get('salespersonId') ?? '';
  // 'balance' (default) prints the existing opening/given/collected/due
  // statement; 'dispatch' prints the Brand → Category → Product Dispatch
  // Stock Summary — mirrors SalespersonStatement.jsx's view switcher.
  const type          = params.get('type') === 'dispatch' ? 'dispatch' : 'balance';

  const [rows, setRows]           = useState(null);
  const [salesperson, setSalesperson] = useState('');
  const [error, setError]         = useState('');

  useEffect(() => {
    Promise.all([
      api.get(`/reports/salesperson-statement?salespersonId=${salespersonId}&from=${from}&to=${to}`),
      api.get('/salespeople'),
    ]).then(([stmtRes, spRes]) => {
      setRows(stmtRes.data.data);
      const sp = spRes.data.data?.find(s => String(s.id) === String(salespersonId));
      if (sp) setSalesperson(sp.route ? `${sp.name} — ${sp.route}` : sp.name);
    }).catch(() => setError('Failed to load report'));
  }, [salespersonId, from, to]);

  return (
    <StatementSheet rows={rows} error={error} type={type} from={from} to={to} who={salesperson} labels={LABELS} />
  );
}
