import { EyeOff, Eye } from 'lucide-react';

export default function ConfirmPasswordField({
  showPasswords,
  form,
  setForm,
  passwordsMatch,
  setShowPasswords,
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
        Confirm Password
      </label>
      <div className="relative">
        <input
          type={showPasswords.confirm ? 'text' : 'password'}
          value={form.confirmPassword}
          onChange={e => setForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
          placeholder="Confirm new password"
          className={`w-full px-3 py-2.5 pr-10 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:border-transparent ${
            form.confirmPassword && !passwordsMatch
              ? 'border-red-300 bg-red-50 focus:ring-red-500'
              : 'border-slate-200 focus:ring-emerald-500'
          }`}
        />
        <button
          type="button"
          onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
        >
          {showPasswords.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {form.confirmPassword && !passwordsMatch && (
        <p className="text-xs text-red-600 mt-1">Passwords do not match</p>
      )}
      {form.confirmPassword && passwordsMatch && (
        <p className="text-xs text-emerald-600 mt-1">Passwords match</p>
      )}
    </div>
  );
}
