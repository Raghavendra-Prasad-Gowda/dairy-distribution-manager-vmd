import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Milk, ShieldCheck } from 'lucide-react';
import VersionTag from '../components/VersionTag';
import BrandedLoader from '../components/ui/BrandedLoader';
import useSignIn from './login/useSignIn';
import MfaSetupForm from './login/MfaSetupForm';
import MfaCodeForm from './login/MfaCodeForm';
import PasswordForm from './login/PasswordForm';
import BackupCodes from './login/BackupCodes';

export default function Login() {
  const { login, verifyMfa, setupRequiredMfa, confirmRequiredMfa, user } = useAuth();
  const {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    error,
    mfaToken,
    mfaCode,
    setMfaCode,
    mfaSubmitting,
    setupToken,
    setupData,
    setupCode,
    setSetupCode,
    setupSubmitting,
    backupCodesToShow,
    setBackupCodesToShow,
    notice,
    slowWarning,
    handleSubmit,
    handleMfaSubmit,
    backToLogin,
    handleSetupConfirm,
    cancelSetup,
  } = useSignIn({ login, setupRequiredMfa, verifyMfa, confirmRequiredMfa });

  if (user && !backupCodesToShow) return <Navigate to="/" replace />;
  if (loading) return (
    <BrandedLoader
      overlay
      open
      tone="brand"
      label={slowWarning ? 'Server is warming up…' : 'Signing in…'}
    />
  );

  return (
    <div className="min-h-screen flex items-center justify-center ddm-gradient">
      {/* Decorative circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute top-1/2 left-8 w-32 h-32 rounded-full bg-white/5" />
      </div>

      <div className="relative w-full max-w-sm mx-4">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="ddm-gradient px-8 py-10 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 mb-4">
              <Milk className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Vikas Milk Dairy</h1>
            <p className="text-emerald-200 mt-1 text-sm font-medium">Distribution Manager</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            {backupCodesToShow ? (
              <BackupCodes
                backupCodesToShow={backupCodesToShow}
                setBackupCodesToShow={setBackupCodesToShow}
              />
            ) : setupToken ? (
              <>
                <div className="flex items-center gap-2 justify-center mb-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <p className="text-slate-700 text-sm font-semibold">Set up two-factor authentication</p>
                </div>
                <p className="text-slate-500 text-xs mb-4 text-center">
                  Your super admin requires MFA on this account. Scan this QR code with an
                  authenticator app, then enter the 6-digit code it shows.
                </p>

                <MfaSetupForm
                  handleSetupConfirm={handleSetupConfirm}
                  error={error}
                  setupData={setupData}
                  setupCode={setupCode}
                  setSetupCode={setSetupCode}
                  setupSubmitting={setupSubmitting}
                  cancelSetup={cancelSetup}
                />
              </>
            ) : mfaToken ? (
              <>
                <div className="flex items-center gap-2 justify-center mb-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <p className="text-slate-700 text-sm font-semibold">Two-factor authentication</p>
                </div>
                <p className="text-slate-500 text-xs mb-6 text-center">
                  Enter the 6-digit code from your authenticator app, or a backup code
                </p>

                <MfaCodeForm
                  handleMfaSubmit={handleMfaSubmit}
                  error={error}
                  mfaCode={mfaCode}
                  setMfaCode={setMfaCode}
                  mfaSubmitting={mfaSubmitting}
                  backToLogin={backToLogin}
                />
              </>
            ) : (
              <>
                <p className="text-slate-500 text-sm mb-6 text-center">Sign in to access your dashboard</p>

                <PasswordForm
                  handleSubmit={handleSubmit}
                  notice={notice}
                  error={error}
                  username={username}
                  setUsername={setUsername}
                  password={password}
                  setPassword={setPassword}
                />
              </>
            )}
          </div>
        </div>

        <p className="text-center text-emerald-300 text-xs mt-5">
          Dairy Distribution Manager · Vikas Milk Dairy
        </p>
        <VersionTag className="text-center text-emerald-400/80 mt-2" />
      </div>
    </div>
  );
}
