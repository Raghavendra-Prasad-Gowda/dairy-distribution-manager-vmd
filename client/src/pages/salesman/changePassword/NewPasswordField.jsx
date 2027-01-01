import { EyeOff, Eye, CheckCircle, AlertCircle } from 'lucide-react';

export default function NewPasswordField({
  showPasswords,
  form,
  handlePasswordChange,
  setShowPasswords,
  validation,
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
        New Password
      </label>
      <div className="relative">
        <input
          type={showPasswords.new ? 'text' : 'password'}
          value={form.newPassword}
          onChange={handlePasswordChange}
          placeholder="Enter new password"
          className="w-full px-3 py-2.5 pr-10 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
        <button
          type="button"
          onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
        >
          {showPasswords.new ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      {/* Password Requirements */}
      <div className="mt-3 space-y-2">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Requirements:</p>
        <div className="space-y-1">
          {[
            { check: validation.minLength, label: 'At least 8 characters' },
            { check: validation.hasUppercase, label: 'One uppercase letter (A-Z)' },
            { check: validation.hasLowercase, label: 'One lowercase letter (a-z)' },
            { check: validation.hasNumber, label: 'One number (0-9)' },
          ].map((req, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs">
              {req.check ? (
                <CheckCircle size={14} className="text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle size={14} className="text-slate-300 flex-shrink-0" />
              )}
              <span className={req.check ? 'text-emerald-700' : 'text-slate-500'}>
                {req.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
