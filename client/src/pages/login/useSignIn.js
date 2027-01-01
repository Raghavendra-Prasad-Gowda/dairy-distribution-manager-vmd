import { useState, useRef, useEffect } from 'react';
import { consumeSessionNotice } from '../../utils/session';
import { armForLogin } from '../../api/coldStart';

export default function useSignIn({ login, setupRequiredMfa, verifyMfa, confirmRequiredMfa }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  // MFA verify step — set once login() reports mfaVerifyRequired (account is
  // already enrolled). While this is non-null the form renders the
  // code-entry screen instead of username/password.
  const [mfaToken, setMfaToken] = useState(null);
  const [mfaCode, setMfaCode]   = useState('');
  const [mfaSubmitting, setMfaSubmitting] = useState(false);

  // Forced first-time enrollment — set once login() reports mfaSetupRequired
  // (a superadmin required MFA on this account but it was never enrolled).
  // setupData holds the QR/otpauth fetched right after login() responds.
  const [setupToken, setSetupToken]   = useState(null);
  const [setupData, setSetupData]     = useState(null); // { otpauth, qrCodeDataUrl }
  const [setupCode, setSetupCode]     = useState('');
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  // Backup codes from a just-completed forced enrollment — shown exactly
  // once, before the user is let into the app. The session is already
  // committed (user is set) by the time this is non-null, so the redirect
  // guard below explicitly waits for this to clear first.
  const [backupCodesToShow, setBackupCodesToShow] = useState(null);

  // One-shot notice left by expireSessionAndRedirect() (session.js) when the
  // user was bounced here by an expired/timed-out session — tells them why
  // they landed back on the login page instead of leaving them guessing.
  // consumeSessionNotice() is a synchronous, side-effect-free-on-repeat read
  // (it clears the sessionStorage flag), so a lazy initializer replaces what
  // used to be a mount-only effect.
  const [notice, setNotice]     = useState(() => consumeSessionNotice() || '');
  const [slowWarning, setSlowWarning] = useState(false);
  const slowTimer = useRef(null);

  useEffect(() => {
    if (!loading) return;
    slowTimer.current = setTimeout(() => setSlowWarning(true), 6000);
    return () => {
      clearTimeout(slowTimer.current);
      setSlowWarning(false);
    };
  }, [loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return setError('Username and password are required');
    setError('');
    setNotice('');
    setLoading(true);
    // Arm the global cold-start screen: if the login + initial dashboard
    // requests hang past 2s (Render free-tier wake), show the branded overlay.
    // Auto-disarms after the first wake hides.
    armForLogin();
    const result = await login(username, password);

    if (result.mfaVerifyRequired) {
      // Password proven, session not issued yet — switch to the code-entry
      // screen. Password is intentionally kept out of state from here on.
      setLoading(false);
      setMfaToken(result.mfaToken);
      setPassword('');
      return;
    }
    if (result.mfaSetupRequired) {
      // Password proven, but this account has never been enrolled — fetch
      // the QR/otpauth right away so the forced-setup screen has something
      // to show the moment it renders. Stays under the same "Signing in…"
      // overlay as the login request itself.
      setPassword('');
      const setup = await setupRequiredMfa(result.mfaToken);
      setLoading(false);
      if (!setup.success) {
        setError(setup.message);
        return;
      }
      setSetupToken(result.mfaToken);
      setSetupData({ otpauth: setup.otpauth, qrCodeDataUrl: setup.qrCodeDataUrl });
      return;
    }

    setLoading(false);
    if (!result.success) {
      setError(result.message);
      // Wrong credentials — clear the password so the user isn't staring at
      // (and re-submitting) the same rejected value; the username is kept
      // since that part wasn't necessarily the problem.
      setPassword('');
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if (!mfaCode) return;
    setError('');
    setMfaSubmitting(true);
    const result = await verifyMfa(mfaToken, mfaCode);
    setMfaSubmitting(false);
    if (!result.success) {
      setError(result.message);
      setMfaCode('');
    }
  };

  const backToLogin = () => {
    setMfaToken(null);
    setMfaCode('');
    setError('');
  };

  const handleSetupConfirm = async (e) => {
    e.preventDefault();
    if (setupCode.length !== 6) return;
    setError('');
    setSetupSubmitting(true);
    const result = await confirmRequiredMfa(setupToken, setupCode);
    setSetupSubmitting(false);
    if (!result.success) {
      setError(result.message);
      setSetupCode('');
      return;
    }
    // Session is already committed at this point — hold on the backup-codes
    // screen (the `user && !backupCodesToShow` guard above keeps this from
    // being replaced by the dashboard redirect) until "Continue" is clicked.
    setSetupToken(null);
    setSetupData(null);
    setBackupCodesToShow(result.backupCodes);
  };

  const cancelSetup = () => {
    setSetupToken(null);
    setSetupData(null);
    setSetupCode('');
    setError('');
  };

  return {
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
  };
}
