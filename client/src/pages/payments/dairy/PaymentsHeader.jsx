import { CreditCard } from 'lucide-react';
import PageHeader from '../../../components/PageHeader';

export default function PaymentsHeader() {
  return (
    <PageHeader icon={CreditCard} title="Dairy Payments" subtitle="Record payments to dairy suppliers" />
  );
}
