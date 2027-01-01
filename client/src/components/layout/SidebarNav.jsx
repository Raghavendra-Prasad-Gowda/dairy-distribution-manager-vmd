import { SidebarLink } from './SidebarLink';
import { DASHBOARD_ITEM } from './navItems';
import { ShieldCheck } from 'lucide-react';

export default function SidebarNav({
  showDashboard,
  compact,
  setMobileOpen,
  user,
  navTree,
}) {
  return (
    <nav className="flex-1 overflow-y-auto py-4 space-y-5 px-2">

      {showDashboard && (
        <div>
          {!compact && (
            <p className="px-2 mb-2 text-[10px] font-bold uppercase tracking-widest text-emerald-300/70">OVERVIEW</p>
          )}
          {compact && <div className="h-px bg-white/10 mx-1 mb-2" />}
          <SidebarLink item={DASHBOARD_ITEM} compact={compact} setMobileOpen={setMobileOpen} />
        </div>
      )}

      {user?.role === 'superadmin' && (
        <div>
          {!compact && (
            <p className="px-2 mb-3 text-[10px] font-bold uppercase tracking-widest text-amber-400/90">
              SUPER ADMIN
            </p>
          )}
          {compact && <div className="h-px bg-white/10 mx-1 mb-2" />}
          <div className="space-y-0.5">
            <SidebarLink
              item={{ to: '/admin/users', icon: ShieldCheck, label: 'Admin Users' }}
              compact={compact}
              setMobileOpen={setMobileOpen}
            />
          </div>
        </div>
      )}

      {navTree.map((module) => (
        <div key={module.moduleLabel}>
          {!compact && (
            <p className="px-2 mb-3 text-[10px] font-bold uppercase tracking-widest text-emerald-400/80">
              {module.moduleLabel}
            </p>
          )}
          {compact && <div className="h-px bg-white/10 mx-1 mb-2" />}
          <div className="space-y-3">
            {module.sections
              // Drop items this role may not see, then drop sections left empty so no bare heading shows.
              .map((section) => ({
                ...section,
                items: section.items
                  .filter(item => !item.superAdminOnly || user?.role === 'superadmin')
                  .filter(item => !item.fullAdminOnly || user?.role !== 'accountant'),
              }))
              .filter((section) => section.items.length > 0)
              .map((section) => (
              <div key={section.label}>
                {!compact && (
                  <div className="flex items-center gap-2 px-2 mb-1">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-white/40 whitespace-nowrap">
                      {section.label}
                    </span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                )}
                <div className="space-y-0.5">
                  {section.items
                    .map((item) => (
                      <SidebarLink key={item.to} item={item} compact={compact} setMobileOpen={setMobileOpen} />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
