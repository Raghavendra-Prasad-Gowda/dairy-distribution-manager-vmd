import { useState } from 'react';
import { PinInputRow } from './PinInputRow';
import { emptyPin, PIN_LENGTH } from './constants';
import api from '../../../api/axios';
import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import { Save } from 'lucide-react';

/** Shared form body used inside both PIN change modals */
export function PinChangeForm({ apiPath, onSuccess, onError }) {
  const [current, setCurrent] = useState(emptyPin());
  const [next,    setNext]    = useState(emptyPin());
  const [confirm, setConfirm] = useState(emptyPin());
  const [error,   setError]   = useState('');
  const [saving,  setSaving]  = useState(false);

  const currentPin = current.join('');
  const nextPin    = next.join('');
  const confirmPin = confirm.join('');
  const allFilled  = currentPin.length === PIN_LENGTH && nextPin.length === PIN_LENGTH && confirmPin.length === PIN_LENGTH;
  const mismatch   = allFilled && nextPin !== confirmPin;
  const canSubmit  = allFilled && !mismatch && !saving;

  const handleChange = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError('');
    setSaving(true);
    try {
      await api.put(apiPath, { currentPin, newPin: nextPin });
      onSuccess();
    } catch (err) {
      const msg = err?.response?.data?.error ?? 'Failed to change PIN';
      setError(msg);
      if (onError) onError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleChange} className="space-y-4">
      <PinInputRow label="Current PIN" value={current} onChange={setCurrent} disabled={saving} hasError={!!error} />
      <PinInputRow label="New PIN (6 digits)" value={next} onChange={setNext} disabled={saving} />
      <PinInputRow label="Confirm New PIN" value={confirm} onChange={setConfirm} disabled={saving} hasError={mismatch} />

      {mismatch && (
        <p className="text-xs font-semibold text-red-600">New PIN and confirmation do not match</p>
      )}
      {error && !mismatch && (
        <p className="text-xs font-semibold text-red-600">{error}</p>
      )}

      <div className="dialog-actions flush-5">
        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
        >
          {saving ? <TumblerSpinner size={14} /> : <Save size={14} />}
          Change PIN
        </button>
      </div>
    </form>
  );
}
