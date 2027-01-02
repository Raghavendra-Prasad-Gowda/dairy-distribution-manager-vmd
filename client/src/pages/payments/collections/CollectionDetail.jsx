import BrandedLoader from '../../../components/ui/BrandedLoader';
import { SpBalanceCard } from './SpBalanceCard';
import PaymentForm from '../../../components/PaymentForm';
import CollectionHistory from './CollectionHistory';

export default function CollectionDetail({ collectionDetail, accountantPaymentLock, mobileDetail, selectedSp, recordCollection, todaysBillAmount, saving, today, openEdit, openDelete }) {
  const { loading, balance, history, payments } = collectionDetail;
  const { setFormDate, isAccountant, blockedMessage } = accountantPaymentLock;
  return (
    <div className={`${mobileDetail ? 'flex' : 'hidden md:flex'} flex-1 flex-col overflow-y-auto bg-slate-50`}>
      {selectedSp ? (
        loading ? (
          <div className="flex-1"><BrandedLoader /></div>
        ) : (
          <div className="p-5 md:p-6 grid grid-cols-1 lg:grid-cols-5 gap-5">

            {/* Balance card + form */}
            <div className="lg:col-span-2 space-y-4">
              {balance && <SpBalanceCard sp={selectedSp} balance={balance} />}

              <div className="ddm-card p-4">
                <h3 className="ddm-section-label mb-3">Record Collection</h3>
                <PaymentForm
                  onSubmit={recordCollection}
                  closingBalance={balance?.closingBalance ?? 0}
                  todaysBillAmount={todaysBillAmount}
                  loading={saving}
                  onDateChange={setFormDate}
                  maxDate={isAccountant ? today : undefined}
                  blockedMessage={blockedMessage}
                />
              </div>
            </div>

            {/* Collection history */}
            <CollectionHistory
              history={history}
              payments={payments}
              today={today}
              isAccountant={isAccountant}
              openEdit={openEdit}
              openDelete={openDelete}
            />
          </div>
        )
      ) : (
        <div className="flex items-center justify-center flex-1 text-slate-400 text-sm">
          Select a salesperson from the list
        </div>
      )}
    </div>
  );
}
