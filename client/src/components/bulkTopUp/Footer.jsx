import Button from '../ui/Button';

export default function Footer({
  step,
  setStep,
  picked,
  handleSave,
  saving,
  entries,
  actionNoun,
}) {
  return (
    step === 'pick' ? (
      <Button size="sm" onClick={() => setStep('amounts')} disabled={picked.length === 0}>
        Next
      </Button>
    ) : (
      <Button size="sm" onClick={handleSave} disabled={saving || entries.length === 0}>
        Add {actionNoun}
      </Button>
    )
  );
}
