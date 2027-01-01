import { TABS } from './constants';
import { Lock, ShieldCheck } from 'lucide-react';

export default function UserTabs({
  setActiveTab,
  activeTab,
}) {
  return (
    <div className="flex-shrink-0 px-4 md:px-6 pt-3 bg-white border-b border-slate-200">
      <div className="flex gap-1 max-w-3xl mx-auto">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-lg border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.id === 'pin' && <Lock size={12} />}
            {tab.id === 'mfa' && <ShieldCheck size={12} />}
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
