import DisabledProductRow from './DisabledProductRow';

export default function DisabledProductList({
  disabled,
  exProductSearch,
  sortedBrandIds,
  byBrand,
  exceptionForm,
  setExceptionForm,
}) {
  return (
    disabled.length === 0 ? (
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-700 text-center">
        {exProductSearch
          ? 'No matching globally-disabled products.'
          : 'All products are currently globally enabled — nothing to create exceptions for.'}
      </div>
    ) : (
      <div className="bg-slate-50 border border-slate-200 rounded-lg max-h-64 overflow-y-auto">
        {sortedBrandIds.map(brandId => {
          const { brandName, products: brandProducts } = byBrand[brandId];

          // Group products within the brand by category, sorted by categoryDisplayOrder
          const byCat = {};
          brandProducts.forEach(p => {
            const key = p.category || '';
            if (!byCat[key]) byCat[key] = { catOrder: p.categoryDisplayOrder ?? 999, products: [] };
            byCat[key].products.push(p);
          });
          const sortedCats = Object.entries(byCat)
            .sort(([, a], [, b]) => a.catOrder - b.catOrder);

          return (
            <div key={brandId}>
              {/* Brand header */}
              <div className="sticky top-0 z-10 bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white uppercase tracking-wider">
                {brandName}
              </div>
              {sortedCats.map(([cat, { products: catProducts }]) => {
                // Sort products within category by displayOrder → name
                const sorted = [...catProducts].sort((a, b) =>
                  (a.displayOrder ?? 999) - (b.displayOrder ?? 999) ||
                  a.productName.localeCompare(b.productName)
                );
                return (
                  <div key={cat || '_none'}>
                    {cat && (
                      <div className="bg-slate-100 border-y border-slate-200 px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        {cat}
                      </div>
                    )}
                    <div className="divide-y divide-slate-100">
                      {sorted.map(p => {
                        const checked = exceptionForm.selectedProducts.has(p.productId);
                        const showPrice = exceptionForm.action === 'enable' && checked;
                        return (
                          <DisabledProductRow
                            p={p}
                            checked={checked}
                            setExceptionForm={setExceptionForm}
                            showPrice={showPrice}
                            exceptionForm={exceptionForm}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    )
  );
}
