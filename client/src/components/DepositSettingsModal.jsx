import { useState } from 'react';
import { Droplet, X } from 'lucide-react';
import LoadingOverlay from './ui/LoadingOverlay';
import { useNotification } from '../context/NotificationContext';
import { useMutation } from '../hooks/useMutation';
import api from '../api/axios';

function DepositToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onToggle}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none flex-shrink-0 cursor-pointer ${
        enabled ? 'bg-emerald-500' : 'bg-slate-300'
      }`}
    >
      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-[1.125rem]' : 'translate-x-0.5'}`} />
    </button>
  );
}

/** A brand's crate deposit switch and rate (per litre/kg — see the server's depositRules.js). */
export default function DepositSettingsModal({ brand, onClose, onSaved }) {
  const { notify } = useNotification();
  const [enabled, setEnabled] = useState(!!brand.depositEnabled);
  const [rate, setRate] = useState(brand.depositPerLitre != null ? String(brand.depositPerLitre) : '');

  const { mutate: save, loading: saving } = useMutation(
    (body) => api.put(`/brands/${brand.id}`, body),
    {
      onSuccess: (res) => {
        onSaved(res.data.data);
        notify(`Deposit settings saved for "${brand.name}"`, 'success');
        onClose();
      },
    }
  );

  const handleSave = () => {
    const depositPerLitre = parseFloat(rate) || 0;
    if (enabled && depositPerLitre <= 0) {
      notify('Enter a deposit rate greater than 0 to enable deposit', 'warning');
      return;
    }
    save({ depositEnabled: enabled, depositPerLitre });
  };

  return (
    <>
      <LoadingOverlay open={saving} message="Saving deposit settings…" />
      <div role="dialog" aria-label="Deposit Settings" className="modal-overlay fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm max-h-[calc(100dvh-2rem)] overflow-y-auto" style={{ animation: 'popIn 0.2s ease' }}>

          <div className="dialog-header flex items-center justify-between px-5 py-4 bg-emerald-800 rounded-t-2xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center">
                <Droplet size={15} className="text-emerald-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Deposit Settings</p>
                <p className="text-emerald-300 text-[11px]">{brand.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-700 rounded-lg transition">
              <X size={15} />
            </button>
          </div>

          <div className="px-5 py-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-700">Deposit Enabled</p>
                <p className="text-[11px] text-slate-400">Charges a crate/container deposit on qualifying stock receipts</p>
              </div>
              <DepositToggle enabled={enabled} onToggle={() => setEnabled(v => !v)} />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Deposit per Litre / Kg (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                disabled={!enabled}
                value={rate}
                onChange={e => setRate(e.target.value)}
                placeholder="0.00"
                className="ddm-input disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Also turn on Crate deposit for the category (Dairy Settings → Categories → edit)
              and for each product (Products → edit). Only crate-packed products with a size qualify.
              Turning a switch on or off takes effect from today; earlier days keep their deposit.
            </p>

            <div className="dialog-actions flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 justify-center px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
