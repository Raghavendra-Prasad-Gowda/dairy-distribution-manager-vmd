import { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import { ShieldCheck } from 'lucide-react';

export default function MfaEnrolForm({
  handleConfirm,
  enrollData,
  manualKey,
  confirmCode,
  setConfirmCode,
  cancelEnroll,
  confirming,
}) {
  return (
    <form onSubmit={handleConfirm} className="space-y-4">
      <p className="text-xs text-slate-500">
        Scan this QR code with an authenticator app (Google Authenticator, Authy, etc.), then enter the 6-digit code it shows.
      </p>
      <div className="flex justify-center">
        <img src={enrollData.qrCodeDataUrl} alt="MFA enrollment QR code" className="w-40 h-40 rounded-lg border border-slate-200" />
      </div>
      {manualKey && (
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Can&apos;t scan? Enter this key manually</label>
          <code className="block text-[11px] break-all bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-600">{manualKey}</code>
        </div>
      )}
      <div>
        <label htmlFor="mfaConfirmCode" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">6-digit code</label>
        <input
          id="mfaConfirmCode"
          type="text"
          inputMode="numeric"
          value={confirmCode}
          onChange={e => setConfirmCode(e.target.value)}
          placeholder="123456"
          maxLength={6}
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-center tracking-[0.3em] font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50"
          autoFocus
        />
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={cancelEnroll} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold px-4 py-2.5 rounded-xl transition">
          Cancel
        </button>
        <button
          type="submit"
          disabled={confirmCode.length !== 6 || confirming}
          className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
        >
          {confirming ? <TumblerSpinner size={14} /> : <ShieldCheck size={14} />}
          Confirm &amp; Enable
        </button>
      </div>
    </form>
  );
}
