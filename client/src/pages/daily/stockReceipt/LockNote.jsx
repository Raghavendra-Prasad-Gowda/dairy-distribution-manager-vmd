export default function LockNote({ submitted }) {
  return (
    <span className="text-xs font-semibold text-amber-700 whitespace-nowrap">
      {submitted ? 'Submitted' : 'Locked'} — ask an admin to unlock this date
    </span>
  );
}
