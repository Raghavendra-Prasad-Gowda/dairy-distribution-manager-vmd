import { Archive } from 'lucide-react';
import ConfirmationModal from '../../../components/ConfirmationModal';

// The dialogs stay mounted while closed (brand = null) so they can animate out.
function ToggleDialog({ brand, onClose, onConfirm }) {
  const enabling = brand?.isActive === false;
  return (
    <ConfirmationModal
      isOpen={!!brand}
      onClose={onClose}
      onConfirm={() => onConfirm(brand)}
      title={enabling ? 'Enable Brand' : 'Disable Brand'}
      message={
        enabling
          ? `Enable "${brand?.name}"? It will reappear across the app — stock entry, reports, and salesman views.`
          : `Disable "${brand?.name}"? It will be hidden everywhere in the app, including reports. All its data stays safe and reappears if you enable it again.`
      }
      confirmText={enabling ? 'Enable' : 'Disable'}
      tone={enabling ? 'success' : 'warning'}
    />
  );
}

export default function BrandConfirmDialogs({
  confirmToggle,
  setConfirmToggle,
  handleToggleActive,
  confirmArchive,
  setConfirmArchive,
  handleArchive,
}) {
  return (
    <>
      <ToggleDialog brand={confirmToggle} onClose={() => setConfirmToggle(null)} onConfirm={handleToggleActive} />
      <ConfirmationModal
        isOpen={!!confirmArchive}
        onClose={() => setConfirmArchive(null)}
        onConfirm={() => handleArchive(confirmArchive)}
        title="Archive Brand"
        message={`Archive "${confirmArchive?.name}"? It will be permanently hidden everywhere in the app and cannot be restored. Historical data is preserved in the database.`}
        confirmText="Archive"
        tone="warning"
        icon={Archive}
      />
    </>
  );
}
