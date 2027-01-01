import { useState } from 'react';
import { Wallet } from 'lucide-react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { getIndiaDate, formatCurrency } from '../utils/dateUtils';
import Footer from './bulkTopUp/Footer';
import TopUpWarning from './bulkTopUp/TopUpWarning';
import TopUpSteps from './bulkTopUp/TopUpSteps';
import useTopUpSelection from './bulkTopUp/useTopUpSelection';

/**
 * Bulk top-up — loads pre-existing dues in one go.
 *
 * A top-up is NOT a payment: it ADDS to what is owed, so it carries forward as
 * an opening balance. Used to seed balances that predate the app.
 *
 * Shared by both ledgers, which have the same shape:
 *   - salesmen owing the dairy  → entryKey "salespersonId"
 *   - the dairy owing a brand   → entryKey "brandId"
 *
 * Two steps: pick the entities, then enter an amount for each.
 */
export default function BulkTopUpModal({
  open,
  onClose,
  entities,
  onSaved,
  notify,
  entryKey       = 'salespersonId',
  nounSingular   = 'salesperson',
  nounPlural     = 'salespeople',
  searchPlaceholder = 'Search name or route…',
  warning,
  titlePrefix    = 'Bulk Top-up',
  // Forwarded into the onSaved payload as-is, for a caller whose endpoint
  // still branches on a paymentMode string. No current caller uses this —
  // deposit top-up (the original reason it was added) now posts to its own
  // endpoint instead — but it's kept as a generic escape hatch.
  paymentMode,
  // Drives the loading/success/error toast text ("Adding {actionNoun}…" etc.)
  // so a caller with a more specific flow (e.g. "deposit top-up") doesn't
  // show the generic "Adding top-up…" wording while it's actually doing
  // something conceptually different.
  actionNoun     = 'top-up',
  // Header band color + icon — matches the "bulk action" dialogs elsewhere
  // in the app (Bulk Update Prices etc.). Deposit top-up passes 'teal' /
  // Landmark to stay visually distinct from the amber dues top-up.
  accent = 'amber',
  icon   = Wallet,
}) {
  const [step, setStep]       = useState('pick'); // 'pick' | 'amounts'
  const [search, setSearch]   = useState('');
  const [picked, setPicked]   = useState([]);     // entity ids
  const [amounts, setAmounts] = useState({});     // { [id]: '1234' }
  const [date, setDate]       = useState(getIndiaDate());
  const [notes, setNotes]     = useState('');
  const [saving, setSaving]   = useState(false);

  // Reset every time the modal is reopened so a previous run never leaks in.
  // Adjusted during render (rather than in an Effect) since this is just
  // state derived from other state — see https://react.dev/learn/you-might-not-need-an-effect
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setStep('pick');
      setSearch('');
      setPicked([]);
      setAmounts({});
      setDate(getIndiaDate());
      setNotes('');
      setSaving(false);
    }
  }

  const {
    list,
    filtered,
    pickedList,
    entries,
    total,
    missingCount,
    toggle,
    allFilteredPicked,
    toggleAllFiltered,
  } = useTopUpSelection({ entities, search, picked, entryKey, amounts, setPicked });

  // Capitalized once for the success toast ("Top-up added…" / "Deposit
  // top-up added…"); the loading/error text stays lowercase mid-sentence.
  const actionLabel = actionNoun.charAt(0).toUpperCase() + actionNoun.slice(1);

  async function handleSave() {
    if (entries.length === 0 || saving) return;
    setSaving(true);
    // Global loading modal (same as bulk price update) rather than a spinner
    // inside the button — the save fans out across several records and
    // cascades each balance, so the whole screen should be blocked meanwhile.
    notify?.(`Adding ${actionNoun}…`, 'loading');
    try {
      const res = await onSaved({
        paymentDate: date,
        notes:       notes.trim() || undefined,
        ...(paymentMode ? { paymentMode } : {}),
        entries,
      });
      notify?.(
        `${actionLabel} added for ${res.count} ${res.count === 1 ? nounSingular : nounPlural}`,
        'success'
      );
      onClose();
    } catch (e) {
      notify?.(e.response?.data?.error ?? `Failed to add ${actionNoun}`, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      accent={accent}
      icon={icon}
      title={titlePrefix}
      subtitle={step === 'pick' ? `Step 1 of 2 — select ${nounPlural}` : 'Step 2 of 2 — enter amounts'}
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <p className="text-xs text-slate-500">
            {step === 'pick'
              ? `${picked.length} selected`
              : <>Total <span className="font-bold text-red-600 tabular-nums">{formatCurrency(total)}</span></>}
          </p>
          <div className="flex items-center gap-2">
            {step === 'amounts' && (
              <Button variant="ghost" size="sm" onClick={() => setStep('pick')} disabled={saving}>
                Back
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>Cancel</Button>
            <Footer
              step={step}
              setStep={setStep}
              picked={picked}
              handleSave={handleSave}
              saving={saving}
              entries={entries}
              actionNoun={actionNoun}
            />
          </div>
        </div>
      }
    >
      {/* What this does — a top-up is a debit, so make that unmissable */}
      <TopUpWarning warning={warning} />

      <TopUpSteps
        step={step}
        search={search}
        setSearch={setSearch}
        searchPlaceholder={searchPlaceholder}
        filtered={filtered}
        list={list}
        nounSingular={nounSingular}
        nounPlural={nounPlural}
        toggleAllFiltered={toggleAllFiltered}
        allFilteredPicked={allFilteredPicked}
        picked={picked}
        toggle={toggle}
        date={date}
        setDate={setDate}
        notes={notes}
        setNotes={setNotes}
        pickedList={pickedList}
        amounts={amounts}
        setAmounts={setAmounts}
        missingCount={missingCount}
      />
    </Modal>
  );
}
