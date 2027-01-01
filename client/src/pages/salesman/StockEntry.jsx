import { useState, useRef } from 'react';
import { ShoppingCart } from 'lucide-react';
import DateSelector from '../../components/DateSelector';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { getIndiaDate } from '../../utils/dateUtils';
import LoadingOverlay from '../../components/ui/LoadingOverlay';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { categoryKey } from './stockEntry/totals';
import ActionBar from './stockEntry/ActionBar';
import ProductList from './stockEntry/ProductList';
import EntryToolbar from './stockEntry/EntryToolbar';
import BalanceCard from './stockEntry/BalanceCard';
import useEntryTotals from './stockEntry/useEntryTotals';
import useEntrySave from './stockEntry/useEntrySave';
import useDispatchEntry from './stockEntry/useDispatchEntry';
import useOwnBalance from './stockEntry/useOwnBalance';
import useStepper from './stockEntry/useStepper';

export default function SalespersonStockEntry() {
  const { notify } = useNotification();
  const { user } = useAuth();

  const [date, setDate]               = useState(getIndiaDate());
  const [collapsedBrands, setCollapsedBrands] = useState({});
  const [collapsedCats, setCollapsedCats]     = useState({});
  const [search, setSearch]           = useState('');
  const inputsRef = useRef({});

  const today = getIndiaDate();
  const salespersonId = user?.salespersonId;

  const { loading, setData, products, dispatch, qty, dayFinalized, setQty } = useDispatchEntry({ salespersonId, date, setCollapsedBrands, setCollapsedCats });

  const { setLedger, balance } = useOwnBalance({ date, salespersonId, notify, dispatch });

  const { hierarchy, flatProducts, brandTotals, grandTotal, totalUnits, filledCount } = useEntryTotals({ products, search, qty });

  // ─── Keyboard nav ─────────────────────────────────────────────────────────
  const handleKeyDown = (e, productId) => {
    if (e.key !== 'Enter' && e.key !== 'Tab') return;
    const idx = flatProducts.findIndex(p => p.productId === productId);
    if (idx < flatProducts.length - 1) {
      e.preventDefault();
      inputsRef.current[flatProducts[idx + 1]?.productId]?.focus();
    }
  };

  const { handleDecrement, handleIncrement } = useStepper({ setQty });

  // ─── Expand / Collapse all ────────────────────────────────────────────────
  const handleExpandAll = () => {
    setCollapsedBrands({});
    setCollapsedCats({});
  };
  const handleCollapseAll = () => {
    const brandIds = [...new Set(products.map(p => p.brandId))];
    setCollapsedBrands(Object.fromEntries(brandIds.map(id => [id, true])));
    const catKeys = [...new Set(products.map(categoryKey))];
    setCollapsedCats(Object.fromEntries(catKeys.map(k => [k, true])));
  };

  const { saving, submitting, handleSave, handleSaveAndSubmit } = useEntrySave({ date, salespersonId, setData, setLedger, products, qty, dispatch, notify });

  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const isBusy    = saving || submitting;
  const isOwing   = balance?.closing > 0;
  const isPast    = date < today;
  // Locked: submitted or past date, unless admin explicitly unlocked it
  const isLocked  = dispatch
    ? dispatch.isLocked
    : isPast || dayFinalized; // no entry on a past or finalized date → locked

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-slate-100">

      {/* Fullscreen loading overlay */}
      <LoadingOverlay open={isBusy} message={submitting ? 'Submitting entry…' : 'Saving entry…'} />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center justify-between gap-3 px-4 py-3.5 bg-emerald-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShoppingCart size={17} className="text-emerald-300 flex-shrink-0" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white leading-tight truncate">
              Stock Entry
            </h1>
            <p className="text-emerald-300 text-xs">Enter today's quantities</p>
          </div>
        </div>
        <DateSelector date={date} onChange={setDate} dark />
      </div>

      {/* ── Scrollable content ───────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">

        {/* ── Balance card ─────────────────────────────────────────────────── */}
        <BalanceCard
          balance={balance}
          isOwing={isOwing}
          brandTotals={brandTotals}
          grandTotal={grandTotal}
        />

        {/* ── Search bar + expand/collapse ──────────────────────────────────── */}
        <EntryToolbar
          products={products}
          search={search}
          setSearch={setSearch}
          handleExpandAll={handleExpandAll}
          handleCollapseAll={handleCollapseAll}
        />

        {/* ── Product list ──────────────────────────────────────────────────── */}
        <ProductList
          loading={loading}
          products={products}
          hierarchy={hierarchy}
          brandTotals={brandTotals}
          collapsedBrands={collapsedBrands}
          qty={qty}
          setCollapsedBrands={setCollapsedBrands}
          collapsedCats={collapsedCats}
          setCollapsedCats={setCollapsedCats}
          handleDecrement={handleDecrement}
          isLocked={isLocked}
          inputsRef={inputsRef}
          setQty={setQty}
          handleKeyDown={handleKeyDown}
          handleIncrement={handleIncrement}
          filledCount={filledCount}
          totalUnits={totalUnits}
          grandTotal={grandTotal}
        />

        {/* Bottom padding so content doesn't hide behind action bar */}
        <div className="h-4" />
      </div>

      {/* ── Sticky action bar ────────────────────────────────────────────────── */}
      <ActionBar
        products={products}
        isLocked={isLocked}
        dispatch={dispatch}
        isPast={isPast}
        dayFinalized={dayFinalized}
        filledCount={filledCount}
        totalUnits={totalUnits}
        grandTotal={grandTotal}
        handleSave={handleSave}
        loading={loading}
        isBusy={isBusy}
        saving={saving}
        setShowSubmitConfirm={setShowSubmitConfirm}
        submitting={submitting}
      />

      {/* ── Submit confirmation modal ─────────────────────────────────────────── */}
      <Modal
        open={showSubmitConfirm}
        onClose={() => setShowSubmitConfirm(false)}
        title="Finalize stock entry?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowSubmitConfirm(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => { setShowSubmitConfirm(false); handleSaveAndSubmit(); }}>
              Finalize &amp; Submit
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-500">
          This will lock your entry for{' '}
          <span className="font-semibold text-slate-700">{date}</span>.
          You won't be able to make changes without admin approval.
        </p>
      </Modal>

    </div>
  );
}
