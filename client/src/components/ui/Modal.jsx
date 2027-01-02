import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
};

// Colored header band — matches the "bulk action" dialogs elsewhere in the
// app (Bulk Update Prices, Bulk Enable/Disable Products), which use a solid
// band + icon + white title/subtitle rather than this component's plain
// white header. Opt-in via the `accent` prop so the six existing plain-header
// callers (simple confirm/edit dialogs) are completely unaffected.
const ACCENT_CLASSES = {
  emerald: { band: 'bg-emerald-800', box: 'bg-emerald-700', subtitle: 'text-emerald-300', close: 'text-emerald-300 hover:text-white hover:bg-emerald-700' },
  amber:   { band: 'bg-amber-600',   box: 'bg-amber-500', subtitle: 'text-amber-100',   close: 'text-amber-100 hover:text-white hover:bg-amber-500' },
  teal:    { band: 'bg-teal-700',    box: 'bg-teal-600',  subtitle: 'text-teal-200',    close: 'text-teal-200 hover:text-white hover:bg-teal-600' },
  red:     { band: 'bg-red-700',     box: 'bg-red-600',   subtitle: 'text-red-200',     close: 'text-red-200 hover:text-white hover:bg-red-600' },
};

function useFocusTrap(open, containerRef) {
  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused = document.activeElement;

    const focusables = () =>
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );

    const initial = focusables()[0];
    if (initial instanceof HTMLElement) initial.focus();

    const onKey = (e) => {
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last  = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, containerRef]);
}

function CloseButton({ onClose, className }) {
  return (
    <button type="button" onClick={onClose} aria-label="Close dialog" className={className}>
      <X size={16} />
    </button>
  );
}

function AccentHeader({ accentCls, icon: Icon, title, subtitle, showClose, onClose }) {
  return (
    <div className={`flex-shrink-0 flex items-center justify-between gap-3 px-5 py-4 ${accentCls.band}`}>
      <div className="flex items-center gap-2.5 min-w-0">
        {Icon && (
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${accentCls.box}`}>
            <Icon size={15} className={accentCls.subtitle} />
          </div>
        )}
        <div className="min-w-0">
          <h3 id="modal-title" className="text-sm font-bold text-white leading-tight truncate">{title}</h3>
          {subtitle && <p className={`text-[11px] mt-0.5 ${accentCls.subtitle} truncate`}>{subtitle}</p>}
        </div>
      </div>
      {showClose && <CloseButton onClose={onClose} className={`flex-shrink-0 p-1.5 rounded-lg transition ${accentCls.close}`} />}
    </div>
  );
}

function PlainHeader({ title, showClose, onClose }) {
  return (
    <div className="flex-shrink-0 flex items-start justify-between gap-3 px-6 pt-5 pb-3">
      <h3 id="modal-title" className="text-base font-bold text-slate-900 leading-tight">{title}</h3>
      {showClose && <CloseButton onClose={onClose} className="text-slate-400 hover:text-slate-600 flex-shrink-0 p-1 -m-1 rounded" />}
    </div>
  );
}

function bodyPadding(title, accentCls) {
  if (!title) return 'p-6';
  return `px-6 pb-5 ${accentCls ? 'pt-4' : ''}`;
}

function accentFor(accent) {
  if (!accent) return null;
  return ACCENT_CLASSES[accent] ?? ACCENT_CLASSES.emerald;
}

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  accent,
  size = 'md',
  showClose = true,
  closeOnBackdrop = true,
  footer = null,
  children,
}) {
  const containerRef = useRef(null);
  useFocusTrap(open, containerRef);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  if (!open) return null;

  const sizeCls  = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
  const accentCls = accentFor(accent);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      className="modal-overlay fixed inset-0 z-[200] flex items-center justify-center px-4 bg-black/50 backdrop-blur-sm"
      onClick={closeOnBackdrop ? onClose : undefined}
      style={{ animation: 'fadeIn 0.15s ease' }}
    >
      {/* The card is capped to the viewport and scrolls in its body, so a long
          dialog never grows past the screen (the card's overflow-hidden would
          otherwise clip the overflowing part out of reach). dvh — not vh — so
          a mobile browser's collapsing address bar is accounted for; browsers
          without dvh drop the declaration and keep the previous uncapped
          behaviour. */}
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${sizeCls} flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden`}
        style={{ animation: 'popIn 0.2s ease', maxHeight: 'calc(var(--vvh, 100dvh) - 2rem)' }}
      >
        {(title || showClose) && (
          accentCls
            ? <AccentHeader accentCls={accentCls} icon={Icon} title={title} subtitle={subtitle} showClose={showClose} onClose={onClose} />
            : <PlainHeader title={title} showClose={showClose} onClose={onClose} />
        )}
        {/* The body is the dialog's single scroll region — callers should lay
            their content out plainly rather than nesting another scroll box,
            which puts two scrollbars side by side and paints the inner one
            over the content. overscroll-contain keeps a scroll gesture that
            reaches the end from chaining to the page behind the backdrop. */}
        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${bodyPadding(title, accentCls)}`}>
          {children}
        </div>
        {footer && (
          <div className="flex-shrink-0 bg-white px-5 py-3 flex justify-end gap-3 border-t border-slate-100">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
