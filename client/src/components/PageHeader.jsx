/** The green title bar at the top of a page. Children are the page's actions, shown on the right. */
export default function PageHeader({ icon: Icon, title, subtitle, className = '', children }) {
  return (
    <div className={`flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 bg-emerald-800 flex-shrink-0 ${className}`}>
      <div className="flex items-center gap-2.5">
        <Icon size={17} className="text-emerald-300 flex-shrink-0" />
        <div>
          <h1 className="text-sm font-bold text-white leading-tight">{title}</h1>
          <p className="text-emerald-300 text-xs">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
