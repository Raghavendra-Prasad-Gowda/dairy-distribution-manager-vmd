import { Pencil, X } from 'lucide-react';
import { numberToWords } from '../../../utils/numberToWords';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';

export default function EditPaymentModal({
  editPayment,
  setEditPayment,
  editForm,
  setEditForm,
  isAccountant,
  today,
  updatePayment,
  editSaving,
}) {
  return (
    editPayment && (
      <div className="modal-overlay fixed inset-0 z-[150] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
        onClick={() => setEditPayment(null)}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto"
          style={{ animation: 'popIn 0.2s ease' }}
          onClick={e => e.stopPropagation()}>

          {/* Modal header */}
          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Pencil size={14} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Edit Payment</p>
                <p className="text-emerald-300 text-[11px]">Correct the details below and save</p>
              </div>
            </div>
            <button onClick={() => setEditPayment(null)} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={15} />
            </button>
          </div>

          <div className="px-5 py-4 space-y-4">
            {/* Amount */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Amount (₹)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                <input
                  type="number" step="0.01" min="0.01" required
                  value={editForm.amount}
                  onChange={e => setEditForm(f => ({ ...f, amount: e.target.value }))}
                  className="w-full pl-8 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white tabular-nums"
                />
              </div>
              {parseFloat(editForm.amount) > 0 && (
                <p className="mt-1.5 text-[11px] text-slate-800 font-bold italic leading-snug">
                  {numberToWords(parseFloat(editForm.amount))}
                </p>
              )}
            </div>

            {/* Mode */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Mode</label>
              <div className="flex flex-wrap gap-1.5">
                {['Cash','UPI','NEFT','RTGS','Cheque'].map(mode => (
                  <button key={mode} type="button"
                    onClick={() => setEditForm(f => ({ ...f, paymentMode: mode }))}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                      editForm.paymentMode === mode
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                        : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
                    }`}>
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest whitespace-nowrap">Details</span>
              <div className="flex-1 h-px bg-emerald-100" />
            </div>

            {/* Date */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Date</label>
              <input type="date"
                aria-label="New payment date"
                max={isAccountant ? today : undefined}
                value={editForm.paymentDate}
                onChange={e => setEditForm(f => ({ ...f, paymentDate: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white appearance-none"
              />
            </div>

            {/* Reference */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Reference</label>
              <input type="text" placeholder="Txn / cheque no."
                value={editForm.reference}
                onChange={e => setEditForm(f => ({ ...f, reference: e.target.value }))}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white"
              />
            </div>
          </div>

          <div className="dialog-actions flex gap-3 px-5 pb-5">
            <button onClick={() => setEditPayment(null)}
              className="flex-1 border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl hover:bg-slate-50 transition text-sm">
              Cancel
            </button>
            <button
              onClick={updatePayment}
              disabled={editSaving || !editForm.amount || !editForm.paymentDate}
              className="flex-1 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold py-2.5 rounded-xl transition text-sm flex items-center justify-center gap-2">
              {editSaving ? <TumblerSpinner size={14} /> : <Pencil size={14} />}
              {editSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    )
  );
}
