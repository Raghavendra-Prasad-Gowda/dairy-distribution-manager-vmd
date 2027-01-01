import { NavLink } from 'react-router-dom';

// ─── Components ───────────────────────────────────────────────────────────────
export 
function SidebarLink({ item, compact, setMobileOpen }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      onClick={() => setMobileOpen && setMobileOpen(false)}
      title={item.label}
      className={({ isActive }) =>
        `flex items-center rounded-xl transition-all duration-150 ${
          compact ? 'justify-center p-3' : 'gap-3 px-3 py-2'
        } ${
          isActive
            ? 'bg-white/20 text-white shadow-sm'
            : 'text-emerald-200 hover:bg-white/10 hover:text-white'
        }`
      }
      end={item.to === '/' || !!item.end}
    >
      {item.dot
        ? <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${item.dot}`} />
        : Icon && <Icon size={16} className="flex-shrink-0" />
      }
      {!compact && <span className="text-sm font-medium">{item.label}</span>}
    </NavLink>
  );
}
