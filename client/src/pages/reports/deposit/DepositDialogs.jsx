import BulkTopUpModal from '../../../components/BulkTopUpModal';
import { Landmark } from 'lucide-react';
import api from '../../../api/axios';
import ConfirmationModal from '../../../components/ConfirmationModal';
import DepositSettingsModal from '../../../components/DepositSettingsModal';

export default function DepositDialogs({ depositBrands, depositLedger, topUpOpen, setTopUpOpen, notify, from, to, setFrom, setTo, configuring, setConfiguring }) {
  const { depositEnabledBrands, activeBrand, setBrands } = depositBrands;
  const { fetchDeposit, deleteTopUpTarget, setDeleteTopUpTarget, doDeleteTopUp } = depositLedger;
  return (
    <>
    {/* Deposit top-up modal — a standalone ledger entry, NOT a payment. It
        only ever feeds this report's running total and never touches the
        dairy's main owed-for-stock balance on the Statement tab. */}
    <BulkTopUpModal
      open={topUpOpen}
      onClose={() => setTopUpOpen(false)}
      entities={depositEnabledBrands}
      notify={notify}
      entryKey="brandId"
      nounSingular="brand"
      nounPlural="brands"
      searchPlaceholder="Search brand…"
      titlePrefix="Deposit Top-up"
      actionNoun="deposit top-up"
      accent="emerald"
      icon={Landmark}
      warning={
        <>
          A deposit top-up records a crate/container deposit already held with
          this brand from before the app. It only adds to this Deposit report's
          running total — it does <strong>not</strong> affect what you owe the
          dairy for stock on the Statement tab.
        </>
      }
      onSaved={async ({ paymentDate, notes, entries }) => {
        const res = await api.post('/dairy-deposit-topups/bulk', { topUpDate: paymentDate, notes, entries });
        // The modal defaults to today, but this report defaults to
        // yesterday — a same-day top-up would otherwise land outside the
        // visible window and look like it silently did nothing. Widen the
        // range to include it (string comparison is safe: both are
        // "YYYY-MM-DD", which sorts chronologically) instead of leaving
        // the user to notice and fix the date pickers themselves.
        const widerFrom = paymentDate < from;
        const widerTo   = paymentDate > to;
        if (widerFrom) setFrom(paymentDate);
        if (widerTo)   setTo(paymentDate);
        if (!widerFrom && !widerTo) await fetchDeposit();
        return res.data.data;
      }}
    />

    <ConfirmationModal
      isOpen={!!deleteTopUpTarget}
      onClose={() => setDeleteTopUpTarget(null)}
      onConfirm={doDeleteTopUp}
      title="Delete Deposit Top-up"
      message="Delete this deposit top-up? This action cannot be undone."
      confirmText="Delete"
      isDanger
    />

    {configuring && activeBrand && (
      <DepositSettingsModal
        brand={activeBrand}
        onClose={() => setConfiguring(false)}
        onSaved={updated => {
          setBrands(prev => prev.map(b => b.id === activeBrand.id ? { ...b, ...updated } : b));
          fetchDeposit();
        }}
      />
    )}
    </>
  );
}
