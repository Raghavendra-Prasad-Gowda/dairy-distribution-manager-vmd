import { BrandBalanceCard } from './BrandBalanceCard';
import RouteBreakdown from './RouteBreakdown';
import PaymentForm from '../../../components/PaymentForm';

export default function PaymentEntry({
  balance,
  activeBrand,
  breakdown,
  today,
  setPaymentPrefill,
  recordPayment,
  saving,
  setFormDate,
  isAccountant,
  blockedMessage,
  paymentPrefill,
}) {
  return (
    <div className="lg:col-span-1 space-y-4 order-1 lg:order-1">

      {balance && (
        <BrandBalanceCard
          brandName={activeBrand?.name ?? ''}
          opening={balance.openingBalance}
          stockValue={balance.stockValue}
          depositValue={Number(balance.depositValue ?? 0)}
          paid={balance.amountPaid}
          closing={balance.closingBalance}
        />
      )}

      {/* Bill Breakdown panel — routes + deposit, shown when routes exist */}
      {<RouteBreakdown
        breakdown={breakdown}
        balance={balance}
        today={today}
        setPaymentPrefill={setPaymentPrefill}
      />}

      <div className="ddm-card p-5">
        <h3 className="ddm-section-label mb-4">Record Payment</h3>
        <PaymentForm
          onSubmit={recordPayment}
          closingBalance={balance?.closingBalance ?? 0}
          loading={saving}
          onDateChange={setFormDate}
          maxDate={isAccountant ? today : undefined}
          blockedMessage={blockedMessage}
          prefill={paymentPrefill}
          onClearPrefill={() => setPaymentPrefill(null)}
          defaultMode="RTGS"
        />
      </div>
    </div>
  );
}
