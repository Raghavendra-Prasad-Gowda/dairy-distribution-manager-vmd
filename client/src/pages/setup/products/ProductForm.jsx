import PricingFields from './PricingFields';
import UnitFields from './UnitFields';

export default function ProductForm({
  handleSubmit,
  form,
  setForm,
  categories,
  editingProduct,
  depositApplies,
  closeModal,
  submitting,
}) {
  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
      <div className="overflow-y-auto overscroll-contain flex-1 min-h-0 px-5 py-4 space-y-4">

        {/* Product name */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Product Name <span className="text-red-400">*</span>
          </label>
          <input
            autoFocus required
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Homogenised Milk"
            className="ddm-input"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Category</label>
          <select
            value={form.categoryId}
            onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
            className="ddm-input bg-white"
          >
            <option value="">— No category —</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {categories.length === 0 && (
            <p className="text-[11px] text-slate-400 mt-1">Add categories in <strong>Dairy → Categories</strong> first.</p>
          )}
        </div>

        <UnitFields
          setForm={setForm}
          form={form}
          editingProduct={editingProduct}
          depositApplies={depositApplies}
        />

        <PricingFields form={form} setForm={setForm} />

      </div>

      {/* Footer */}
      <div className="flex gap-3 px-5 py-4 border-t border-slate-100 flex-shrink-0">
        <button
          type="button" onClick={closeModal}
          className="flex-1 px-4 py-2.5 text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
        >
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="ddm-btn-primary flex-1 justify-center">
          {editingProduct ? 'Save Changes' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}
