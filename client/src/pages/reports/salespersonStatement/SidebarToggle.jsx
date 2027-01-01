import { ChevronRight, ChevronLeft } from 'lucide-react';

export default function SidebarToggle({
  setSidebarCollapsed,
  sidebarCollapsed,
}) {
  return (
    <button
      onClick={() => setSidebarCollapsed(v => !v)}
      title={sidebarCollapsed ? 'Show salesperson list' : 'Hide salesperson list'}
      aria-label={sidebarCollapsed ? 'Show salesperson list' : 'Hide salesperson list'}
      style={{ left: sidebarCollapsed ? '6px' : '16rem' }}
      className={`absolute top-16 z-20 flex items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg ring-2 ring-white transition-[left,background-color] duration-200 ${
        sidebarCollapsed ? 'w-10 h-10' : 'w-7 h-7 -translate-x-1/2'
      }`}
    >
      {sidebarCollapsed ? <ChevronRight size={19} /> : <ChevronLeft size={15} />}
    </button>
  );
}
