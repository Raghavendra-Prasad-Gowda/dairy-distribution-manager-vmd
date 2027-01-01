import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import StatementSheet from '../../components/StatementSheet';

const LABELS = {
  title: 'My Account Statement',
  dispatchTitle: 'My Dispatch Stock Summary',
  givenTotal: 'Total Billed',
  collectedTotal: 'Total Paid',
  closing: 'Balance',
  given: 'Billed',
  collected: 'Paid',
  due: 'Balance',
  dispatchTotalRow: 'TOTAL',
};

export default function MyStatementPrint() {
  const [params]   = useSearchParams();
  const from       = params.get('from') ?? '';
  const to         = params.get('to')   ?? '';
  // 'balance' (default) prints the existing opening/billed/paid/closing
  // statement; 'dispatch' prints this salesman's own Dispatch Stock Summary —
  // mirrors MyStatement.jsx's view switcher.
  const type       = params.get('type') === 'dispatch' ? 'dispatch' : 'balance';
  const { user }   = useAuth();

  const [rows, setRows]   = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/salesperson-statement/me?from=${from}&to=${to}`)
      .then(r => setRows(r.data.data))
      .catch(() => setError('Failed to load statement'));
  }, [from, to]);

  return (
    <StatementSheet
      rows={rows}
      error={error}
      type={type}
      from={from}
      to={to}
      who={user?.salespersonName ?? ''}
      labels={LABELS}
    />
  );
}
