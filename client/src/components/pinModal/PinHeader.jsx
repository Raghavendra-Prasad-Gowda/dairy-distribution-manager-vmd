import { Lock, X, ShieldAlert } from 'lucide-react';

export default function PinHeader({ isLocked, title, onClose }) {
  const Icon = isLocked ? ShieldAlert : Lock;
  return (
    <div className="w-full flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isLocked ? 'bg-red-100' : 'bg-emerald-100'}`}>
          <Icon size={15} className={isLocked ? 'text-red-600' : 'text-emerald-700'} />
        </div>
        <p className="text-sm font-bold text-slate-900">{isLocked ? 'PIN Locked' : title}</p>
      </div>
      <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition">
        <X size={15} />
      </button>
    </div>
  );
}
