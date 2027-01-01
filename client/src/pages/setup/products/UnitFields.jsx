import { sizeOptions } from './form';
import DepositSwitchRow from '../../../components/DepositSwitchRow';

export default function UnitFields({
  setForm,
  form,
  editingProduct,
  depositApplies,
}) {
  return (
    <>
    {/* Divider: Unit & Container */}
    <div className="flex items-center gap-2 pt-1">
      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest whitespace-nowrap">Unit & Container</span>
      <div className="flex-1 h-px bg-emerald-100" />
    </div>

    {/* Unit type — pill buttons */}
    <div>
      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Unit Type</label>
      <div className="flex gap-2">
        {['ml', 'gram', 'piece'].map(u => (
          <button
            key={u} type="button"
            onClick={() => setForm(f => ({ ...f, unitType: u, unitSize: u !== 'piece' ? (f.unitSize || '500') : '' }))}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
              form.unitType === u
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
            }`}
          >
            {u}
          </button>
        ))}
      </div>
    </div>

    {/* Size per unit */}
    {form.unitType !== 'piece' && (
      <div>
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
          Size per unit ({form.unitType})
        </label>
        <select
          value={form.unitSize}
          onChange={e => setForm(f => ({ ...f, unitSize: e.target.value }))}
          className="ddm-input bg-white"
        >
          <option value="">— Select size —</option>
          {sizeOptions(form.unitSize).map(s => <option key={s} value={s}>{s} {form.unitType}</option>)}
        </select>
      </div>
    )}

    {/* Container type — pill buttons */}
    <div>
      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Container</label>
      <div className="flex gap-2">
        {[{ val: '', label: 'None' }, { val: 'crate', label: 'Crate' }, { val: 'box', label: 'Box' }].map(({ val, label }) => (
          <button
            key={val} type="button"
            onClick={() => setForm(f => ({ ...f, containerType: val, unitsPerContainer: val ? f.unitsPerContainer : '' }))}
            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
              form.containerType === val
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>

    {/* Units per container */}
    {form.containerType && (
      <div>
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
          Units per {form.containerType === 'crate' ? 'Crate' : 'Box'}
        </label>
        <input
          type="number" min="1"
          value={form.unitsPerContainer}
          onChange={e => setForm(f => ({ ...f, unitsPerContainer: e.target.value }))}
          placeholder="e.g. 12"
          className="ddm-input"
        />
      </div>
    )}
    {editingProduct && depositApplies && (
      <DepositSwitchRow checked={form.depositEnabled} onChange={v => setForm(f => ({ ...f, depositEnabled: v }))} hint="Changes apply from today; earlier days stay as they are" />
    )}
    </>
  );
}
