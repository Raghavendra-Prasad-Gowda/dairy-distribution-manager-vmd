import { useNotification } from '../../../context/NotificationContext';
import { useAuth } from '../../../context/AuthContext';
import React from 'react';
import Button from '../../../components/ui/Button';
import { Share2 } from 'lucide-react';
import { formatDateShort } from '../../../utils/dateUtils';
import ConfirmationModal from '../../../components/ConfirmationModal';
import Modal from '../../../components/ui/Modal';
import BillSheet from '../../../components/BillSheet';
import useBills from './useBills';
import BillPreview from './BillPreview';
import BillHistory from './BillHistory';

/**
 * The "Bills" tab of the Salesperson Statement page — generates the printed
 * cash/credit bill for the salesperson currently selected in the page's own
 * sidebar, over the date range already chosen in the page's Filters card, and
 * keeps a per-salesperson history of every bill issued to them.
 *
 * Deliberately takes no salesperson picker or date inputs of its own — those
 * already exist one level up (the sidebar search/list and the From/To
 * filters), so switching salesperson or period here works exactly the way it
 * does for the Account Statement and Dispatch Stock Summary tabs.
 */
export function BillsTab({ salespersonId, salespersonName, from, to }) {
  const { notify } = useNotification();
  const { user } = useAuth();

  const {
    issuing,
    confirmGenerate,
    setConfirmGenerate,
    confirmBill,
    setConfirmBill,
    sharingBillId,
    previewBill,
    setPreviewBill,
    previewSharing,
    preview,
    previewLoading,
    bills,
    historyLoading,
    issueBill,
    deleteBill,
    shareBill,
    previewBillDialog,
    sharePreviewBill,
  } = useBills({ salespersonId, from, to, notify });

  const hasSupply = (preview?.totalAmount ?? 0) > 0;
  const periodLabel = from === to ? from : `${from} to ${to}`;

  return (
    <div className="space-y-6">

      {/* ── Bill details ──────────────────────────────────────────── */}
      <div className="ddm-card p-4">
        <p className="text-xs text-slate-500">
          Bills the period selected above (<strong>{periodLabel}</strong>) for <strong>{salespersonName}</strong>.
          Bill No. is allocated automatically when you generate — it continues the dairy&rsquo;s series.
        </p>
      </div>

      {/* ── Preview ───────────────────────────────────────────────── */}
      <BillPreview
        issuing={issuing}
        hasSupply={hasSupply}
        previewLoading={previewLoading}
        setConfirmGenerate={setConfirmGenerate}
        preview={preview}
      />

      {/* ── History ───────────────────────────────────────────────── */}
      <BillHistory
        bills={bills}
        salespersonName={salespersonName}
        historyLoading={historyLoading}
        previewBillDialog={previewBillDialog}
        shareBill={shareBill}
        sharingBillId={sharingBillId}
        user={user}
        setConfirmBill={setConfirmBill}
      />

      <ConfirmationModal
        isOpen={confirmGenerate}
        onClose={() => setConfirmGenerate(false)}
        onConfirm={issueBill}
        title="Generate Bill"
        message={`Generate a bill for ${salespersonName} covering ${periodLabel}? Bill No. is allocated automatically and continues the dairy's series — it can't be reused once issued.`}
        confirmText="Generate"
      />

      <ConfirmationModal
        isOpen={!!confirmBill}
        onClose={() => setConfirmBill(null)}
        onConfirm={() => deleteBill(confirmBill)}
        title="Delete Bill"
        message={confirmBill
          ? `Delete bill #${confirmBill.billNumber} for ${confirmBill.partyName}? The bill number will not be reused.`
          : ''}
        isDanger
        confirmText="Delete"
      />

      <Modal
        open={!!previewBill}
        onClose={() => setPreviewBill(null)}
        title={previewBill ? `Bill #${previewBill.billNumber}` : ''}
        subtitle={previewBill
          ? `${previewBill.partyName} — ${formatDateShort(previewBill.fromDate)} to ${formatDateShort(previewBill.toDate)}`
          : ''}
        size="xl"
        accent="emerald"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreviewBill(null)}>Close</Button>
            <Button variant="success" icon={Share2} loading={previewSharing} onClick={sharePreviewBill}>
              Share on WhatsApp
            </Button>
          </>
        }
      >
        {previewBill && <BillSheet bill={previewBill} />}
      </Modal>
    </div>
  );
}
