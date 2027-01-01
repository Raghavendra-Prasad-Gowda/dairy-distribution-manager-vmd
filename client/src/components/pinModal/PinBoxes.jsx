

export default function PinBoxes({
  digits,
  inputRefs,
  handleKey,
  loading,
  error,
}) {
  return (
    <div className="flex gap-1.5">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={el => inputRefs.current[i] = el}
          type="password"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={() => {}}
          onKeyDown={e => handleKey(e, i)}
          disabled={loading}
          className={`w-10 h-12 text-center text-lg font-bold border-2 rounded-xl outline-none transition
            ${d ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-800'}
            ${error ? 'border-red-400 bg-red-50' : ''}
            focus:border-emerald-500 focus:bg-emerald-50
            disabled:opacity-50`}
        />
      ))}
    </div>
  );
}
