import { useNotification } from '../../../context/NotificationContext';
import { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { Lock } from 'lucide-react';
import BrandedLoader from '../../../components/ui/BrandedLoader';
import Modal from '../../../components/ui/Modal';
import { PinChangeForm } from './PinChangeForm';

// ─── P&L PIN gate toggle ──────────────────────────────────────────────────────
export 
function PlPinToggleSection() {
  const { notify } = useNotification();
  const [enabled,      setEnabled]      = useState(true);
  const [loading,      setLoading]      = useState(true);
  const [saving,       setSaving]       = useState(false);
  const [showPlPinModal, setShowPlPinModal] = useState(false);

  // Load current setting on mount.
  useEffect(() => {
    api.get('/pin/settings')
      .then(r => setEnabled(r.data.data.plPinEnabled))
      .catch(() => notify('Failed to load PIN settings', 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const handleToggle = async () => {
    setSaving(true);
    try {
      await api.put('/pin/settings', { plPinEnabled: !enabled });
      setEnabled(v => !v);
      notify(`P&L PIN gate ${!enabled ? 'enabled' : 'disabled'}`, 'success');
    } catch (err) {
      notify(err?.response?.data?.error ?? 'Failed to update setting', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePlPinSuccess = () => {
    notify('P&L PIN changed successfully', 'success');
    setShowPlPinModal(false);
  };

  return (
    <>
      <div className="ddm-card p-5">
        <div className="flex items-center gap-2.5 mb-4 pb-3.5 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Lock size={15} className="text-amber-700" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Profit &amp; Loss PIN Gate</p>
            <p className="text-xs text-slate-400">Control whether a PIN is required to view P&amp;L data</p>
          </div>
        </div>
        {loading ? (
          <BrandedLoader size="sm" hideBrand inlinePadY="py-4" />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Require PIN for Profit &amp; Loss</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {enabled
                    ? 'Admins must enter the PIN to view P&L data.'
                    : 'P&L report is open to all admins without a PIN.'}
                </p>
              </div>
              {/* Toggle switch */}
              <button
                onClick={handleToggle}
                disabled={saving}
                aria-pressed={enabled}
                aria-label={enabled ? 'Disable P&L PIN gate' : 'Enable P&L PIN gate'}
                className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-1 disabled:opacity-50 ${enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${enabled ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            {/* Set P&L PIN button — separate PIN from the edit PIN */}
            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs text-slate-500 mb-3">
                The P&amp;L PIN is independent of the edit PIN. Change it here without affecting payment edits.
              </p>
              <button
                onClick={() => setShowPlPinModal(true)}
                className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
              >
                <Lock size={14} />
                Set P&amp;L PIN
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={showPlPinModal}
        onClose={() => setShowPlPinModal(false)}
        title="Set P&L PIN"
        subtitle="Protects Profit & Loss"
        icon={Lock}
        accent="amber"
        size="sm"
      >
        <PinChangeForm
          apiPath="/pin/update-pl"
          onSuccess={handlePlPinSuccess}
        />
      </Modal>
    </>
  );
}
