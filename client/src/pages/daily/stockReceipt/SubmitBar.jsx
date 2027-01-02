import { Lock } from 'lucide-react';
import Button from '../../../components/ui/Button';

/* Accountant only. Always in place (disabled when it can't be used) so it doesn't come and go while a new
   date loads. */
export default function SubmitBar({ submitted, loading, disabled, onClick }) {
  return (
    <div className="border-t border-slate-100 px-3 py-2 flex justify-end">
      <Button size="sm" variant="solid-amber" icon={Lock} loading={loading} disabled={disabled} onClick={onClick}>
        {submitted ? 'Submitted' : 'Finalise & Submit'}
      </Button>
    </div>
  );
}
