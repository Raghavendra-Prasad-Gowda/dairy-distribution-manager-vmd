import { useNotification } from '../../../context/NotificationContext';
import { useState, useCallback, useEffect } from 'react';
import api from '../../../api/axios';
import { ShieldCheck, AlertTriangle, Lock } from 'lucide-react';
import BrandedLoader, { TumblerSpinner } from '../../../components/ui/BrandedLoader';
import useMfaEnrolment from './useMfaEnrolment';
import useMfaDisable from './useMfaDisable';
import DisableMfaModal from './DisableMfaModal';
import MfaEnrolForm from './MfaEnrolForm';

// ─── MFA (superadmin-only two-factor login) ────────────────────────────────
// Self-service only — always acts on the calling superadmin's own account
// (server-side too: adminUsers.controller.js's mfa* handlers ignore any :id).
export 
function MfaSection() {
  const { notify } = useNotification();
  const [status, setStatus]   = useState(null); // { mfaEnabled }
  const [loading, setLoading] = useState(true);

  // loading starts true (useState(true) above) so the first render shows the
  // BrandedLoader without a synchronous setState in the mount effect below —
  // only .finally() flips it back off, same pattern as PlPinToggleSection.
  const loadStatus = useCallback(() => {
    api.get('/admin-users/mfa/status')
      .then(r => setStatus(r.data.data))
      .catch(() => notify('Failed to load MFA status', 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const {
    enrolling,
    enrollData,
    confirmCode,
    setConfirmCode,
    confirming,
    backupCodes,
    setBackupCodes,
    startEnroll,
    cancelEnroll,
    handleConfirm,
  } = useMfaEnrolment({ notify, loadStatus });

  const {
    showDisableModal,
    setShowDisableModal,
    disablePassword,
    setDisablePassword,
    disabling,
    handleDisable,
  } = useMfaDisable({ notify, loadStatus });

  let manualKey = '';
  if (enrollData?.otpauth) {
    try { manualKey = new URL(enrollData.otpauth).searchParams.get('secret') ?? ''; } catch { /* malformed URI — leave blank, QR code still works */ }
  }

  return (
    <div className="ddm-card p-5">
      <div className="flex items-center gap-2.5 mb-4 pb-3.5 border-b border-slate-100">
        <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
          <ShieldCheck size={15} className="text-emerald-700" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">Two-Factor Authentication</p>
          <p className="text-xs text-slate-400">Extra login security for your super admin account</p>
        </div>
      </div>

      {loading ? (
        <BrandedLoader size="sm" hideBrand inlinePadY="py-4" />
      ) : backupCodes ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg text-xs">
            <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
            <span>Save these one-time backup codes somewhere safe. Each works once if you lose access to your authenticator app. They won&apos;t be shown again.</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {backupCodes.map(code => (
              <code key={code} className="text-center text-xs font-mono font-semibold bg-slate-50 border border-slate-200 rounded-lg py-2 text-slate-700">{code}</code>
            ))}
          </div>
          <button
            onClick={() => setBackupCodes(null)}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            Done
          </button>
        </div>
      ) : enrollData ? (
        <MfaEnrolForm
          handleConfirm={handleConfirm}
          enrollData={enrollData}
          manualKey={manualKey}
          confirmCode={confirmCode}
          setConfirmCode={setConfirmCode}
          cancelEnroll={cancelEnroll}
          confirming={confirming}
        />
      ) : status?.mfaEnabled ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold">
            <ShieldCheck size={16} />
            MFA is enabled on your account
          </div>
          <button
            onClick={() => setShowDisableModal(true)}
            className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            <Lock size={14} />
            Disable MFA
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Require a code from an authenticator app every time you log in, in addition to your password.
          </p>
          <button
            onClick={startEnroll}
            disabled={enrolling}
            className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-300 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            {enrolling ? <TumblerSpinner size={14} /> : <ShieldCheck size={14} />}
            Enable MFA
          </button>
        </div>
      )}

      <DisableMfaModal
        showDisableModal={showDisableModal}
        setShowDisableModal={setShowDisableModal}
        handleDisable={handleDisable}
        disablePassword={disablePassword}
        setDisablePassword={setDisablePassword}
        disabling={disabling}
      />
    </div>
  );
}
