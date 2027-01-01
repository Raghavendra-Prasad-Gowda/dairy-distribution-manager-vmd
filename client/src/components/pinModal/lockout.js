export const LOCK_KEY     = 'vmd_pin_lockout_until';

export const ATTEMPTS_KEY = 'vmd_pin_attempts';

export const MAX_ATTEMPTS = 15;

export const LOCKOUT_MS   = 20 * 60 * 1000;

// 20 minutes
export const PIN_LENGTH   = 6;

export function getLockoutRemaining() {
  const until = parseInt(localStorage.getItem(LOCK_KEY) || '0');
  const remaining = until - Date.now();
  return remaining > 0 ? remaining : 0;
}

export function formatRemaining(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function recordFailedAttempt() {
  const attempts = parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0') + 1;
  if (attempts >= MAX_ATTEMPTS) {
    localStorage.setItem(LOCK_KEY, String(Date.now() + LOCKOUT_MS));
    localStorage.removeItem(ATTEMPTS_KEY);
    return { locked: true, attempts };
  }
  localStorage.setItem(ATTEMPTS_KEY, String(attempts));
  return { locked: false, attempts };
}

export function clearAttempts() {
  localStorage.removeItem(ATTEMPTS_KEY);
  localStorage.removeItem(LOCK_KEY);
}
