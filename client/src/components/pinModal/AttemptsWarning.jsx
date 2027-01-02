import { MAX_ATTEMPTS } from './lockout';

export default function AttemptsWarning({ attempts }) {
  if (!(attempts > 0)) return null;
  const left = MAX_ATTEMPTS - attempts;
  return (
    <p className="text-[11px] text-amber-600 font-semibold bg-amber-50 px-3 py-1.5 rounded-lg -mb-1 w-full text-center">
      {left} attempt{left === 1 ? '' : 's'} remaining before 20-minute lockout
    </p>
  );
}
