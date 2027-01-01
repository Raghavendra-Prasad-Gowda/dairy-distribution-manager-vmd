import { PIN_LENGTH } from './constants';
import { useRef, useCallback } from 'react';

/** Reusable row of 6 digit PIN input boxes, styled to match PinModal */
export function PinInputRow({ value, onChange, disabled, hasError, label }) {
  const refs = useRef([]);

  const handleKey = useCallback((e, idx) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...value];
      if (next[idx]) {
        next[idx] = '';
        onChange(next);
      } else if (idx > 0) {
        next[idx - 1] = '';
        onChange(next);
        refs.current[idx - 1]?.focus();
      }
      return;
    }
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      const next = [...value];
      next[idx] = e.key;
      onChange(next);
      if (idx < PIN_LENGTH - 1) refs.current[idx + 1]?.focus();
    }
  }, [value, onChange]);

  return (
    <div>
      {label && <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">{label}</p>}
      <div className="flex gap-2">
        {value.map((d, i) => (
          <input
            key={i}
            ref={el => refs.current[i] = el}
            type="password"
            inputMode="numeric"
            maxLength={1}
            value={d}
            onChange={() => {}}
            onKeyDown={e => handleKey(e, i)}
            disabled={disabled}
            className={`w-10 h-12 text-center text-lg font-bold border-2 rounded-xl outline-none transition
              ${d ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-800'}
              ${hasError ? 'border-red-400 bg-red-50' : ''}
              focus:border-emerald-500 focus:bg-emerald-50
              disabled:opacity-50`}
          />
        ))}
      </div>
    </div>
  );
}

