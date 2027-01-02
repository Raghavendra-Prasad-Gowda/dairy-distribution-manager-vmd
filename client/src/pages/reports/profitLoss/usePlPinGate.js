import { useState, useEffect } from 'react';
import api from '../../../api/axios';

/**
 * Whether the P&L PIN must be typed before the page renders. Fail-closed: the gate stays on if the setting
 * cannot be read. Verification lasts only while the page is mounted, so the PIN is asked on every visit.
 */
export function usePlPinGate() {
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [plPinEnabled,    setPlPinEnabled]    = useState(true);
  const [pinVerified, setPinVerified] = useState(false);

  useEffect(() => {
    api.get('/pin/settings')
      .then(r => setPlPinEnabled(r.data.data.plPinEnabled))
      .catch(() => {}) // fail-closed: plPinEnabled stays true
      .finally(() => setSettingsLoading(false));
  }, []);

  return {
    settingsLoading,
    needsPin: plPinEnabled && !pinVerified,
    markVerified: () => setPinVerified(true),
  };
}
