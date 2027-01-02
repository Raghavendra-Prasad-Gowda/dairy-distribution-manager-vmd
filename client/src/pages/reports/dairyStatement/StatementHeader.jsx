import { FileText } from 'lucide-react';
import PageHeader from '../../../components/PageHeader';

export default function StatementHeader({
  inShell,
}) {
  return (
    !inShell && (
      <PageHeader icon={FileText} title="Dairy Statement" subtitle="Account statement per dairy brand" />
    )
  );
}
