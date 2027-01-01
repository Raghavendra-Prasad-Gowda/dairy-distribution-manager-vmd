import { AlertCircle, ShieldCheck, ArrowLeft } from 'lucide-react';
import { TumblerSpinner } from '../../components/ui/BrandedLoader';

export default function MfaCodeForm({
  handleMfaSubmit,
  error,
  mfaCode,
  setMfaCode,
  mfaSubmitting,
  backToLogin,
}) {
  return (
    <form onSubmit={handleMfaSubmit} className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="mfaCode" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Authentication code
        </label>
        <div className="relative">
          <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="mfaCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={mfaCode}
            onChange={(e) => setMfaCode(e.target.value)}
            placeholder="123456"
            required
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm text-center tracking-[0.3em] font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition bg-slate-50"
            autoFocus
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={!mfaCode || mfaSubmitting}
        className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-300 text-white font-semibold py-2.5 px-4 rounded-lg transition-all text-sm mt-2"
      >
        {mfaSubmitting ? <TumblerSpinner size={14} /> : null}
        Verify
      </button>

      <button
        type="button"
        onClick={backToLogin}
        className="w-full flex items-center justify-center gap-1.5 text-slate-500 hover:text-slate-700 text-xs font-semibold py-1.5 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to login
      </button>
    </form>
  );
}
