import { ShieldCheck, AlertTriangle } from 'lucide-react';

export default function BackupCodes({
  backupCodesToShow,
  setBackupCodesToShow,
}) {
  return (
    <>
      <div className="flex items-center gap-2 justify-center mb-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-700" />
        <p className="text-slate-700 text-sm font-semibold">MFA enabled — save your backup codes</p>
      </div>
      <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg text-xs mt-4 mb-4">
        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
        <span>
          Save these one-time codes somewhere safe. Each works once if you lose access to
          your authenticator app. They won&apos;t be shown again.
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-6">
        {backupCodesToShow.map((code) => (
          <code
            key={code}
            className="text-center text-xs font-mono font-semibold bg-slate-50 border border-slate-200 rounded-lg py-2 text-slate-700"
          >
            {code}
          </code>
        ))}
      </div>
      <button
        onClick={() => setBackupCodesToShow(null)}
        className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 px-4 rounded-lg transition-all text-sm"
      >
        Continue to dashboard
      </button>
    </>
  );
}
