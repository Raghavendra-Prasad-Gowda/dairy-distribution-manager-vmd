import { useState, useRef } from 'react';
import { useApiResource } from '../../../hooks/useApiResource';
import api from '../../../api/axios';
import { shareBillPdf, renderBillPdf } from '../../../utils/billPdf';

export default function useBills({ salespersonId, from, to, notify }) {
  const [issuing, setIssuing]         = useState(false);
  const [confirmGenerate, setConfirmGenerate] = useState(false);
  const [confirmBill, setConfirmBill] = useState(null);

  // Which row's share is in flight, for that row's own button spinner.
  const [sharingBillId, setSharingBillId] = useState(null);

  // The bill currently shown in the on-screen preview dialog (see
  // previewBillDialog below).
  const [previewBill, setPreviewBill] = useState(null);
  const [previewSharing, setPreviewSharing] = useState(false);
  const previewPdfRef = useRef(null);

  // Preview follows the salesperson/period selection — an admin should see
  // what the bill will say before it gets a number, because a number once
  // issued is part of the dairy's series (see POST /bills).
  const { data: preview, loading: previewLoading } = useApiResource(
    salespersonId && from && to ? '/bills/preview' : null,
    { params: { salespersonId, from, to }, initialData: null }
  );

  // History is scoped to this one salesperson — re-fetches automatically
  // whenever the sidebar selection changes, the same way the statement report
  // above does.
  const { data: bills, setData: setBills, loading: historyLoading } = useApiResource(
    salespersonId ? '/bills' : null,
    { params: { salespersonId }, initialData: [] }
  );

  async function issueBill() {
    setIssuing(true);
    try {
      const res = await api.post('/bills', {
        salespersonId: Number(salespersonId),
        from,
        to,
      });
      const bill = res.data.data;
      notify(`Bill #${bill.billNumber} generated`, 'success');
      // Prepend locally instead of re-fetching — the history is ordered by
      // bill number desc and this bill carries the highest one.
      setBills((prev) => [bill, ...prev]);
      window.open(`/print/bill?id=${bill.id}`, '_blank');
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to generate bill', 'error');
    } finally {
      setIssuing(false);
    }
  }

  async function deleteBill(bill) {
    try {
      await api.delete(`/bills/${bill.id}`);
      setBills((prev) => prev.filter((b) => b.id !== bill.id));
      notify(`Bill #${bill.billNumber} deleted`, 'success');
    } catch (e) {
      notify(e.response?.data?.error ?? 'Failed to delete bill', 'error');
    } finally {
      setConfirmBill(null);
    }
  }

  // Shares a bill straight from its History row — no detour through the
  // print page first. `bills` already carries each row's full `lines`
  // (see GET /bills), so renderBillPdf can build the PDF from that data
  // directly; it draws native vector text/tables rather than screenshotting
  // a mounted sheet, so no DOM render is needed here at all.
  async function shareBill(bill) {
    setSharingBillId(bill.id);
    await shareBillPdf({ bill, notify });
    setSharingBillId(null);
  }

  // Opens the on-screen preview dialog for an issued bill (see the Modal
  // near the bottom of this component), and pre-warms its PDF in the
  // background — the dialog knows exactly which bill it's showing the
  // instant it opens, so there's no reason to wait for the Share tap to
  // start building it (see BillPrint.jsx for why that matters on iOS).
  function previewBillDialog(bill) {
    setPreviewBill(bill);
    const promise = renderBillPdf(bill);
    previewPdfRef.current = promise;
    promise.catch(() => {
      if (previewPdfRef.current === promise) previewPdfRef.current = null;
    });
  }

  async function sharePreviewBill() {
    if (!previewBill) return;
    setPreviewSharing(true);
    await shareBillPdf({ bill: previewBill, pdfPromise: previewPdfRef.current, notify });
    setPreviewSharing(false);
  }

  return {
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
  };
}
