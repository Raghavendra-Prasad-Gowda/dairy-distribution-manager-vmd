import { useApiResources } from '../../../hooks/useApiResources';
import { categoryKey } from './totals';

export default function useDispatchEntry({ salespersonId, date, setCollapsedBrands, setCollapsedCats }) {
  // ─── Load products + dispatch ─────────────────────────────────────────────
  const dataUrls = salespersonId
    ? [`/salespeople/${salespersonId}/prices?date=${date}`, `/dispatches?date=${date}`, `/dispatches/day-status?date=${date}`]
    : [];

  const { data, loading, setData } = useApiResources(dataUrls, {
    initialData: { products: [], dispatch: null, qty: {}, dayFinalized: false },
    select: ([priceItems, dispatches, dayStatus]) => {
      const items          = priceItems ?? [];
      const todayDispatch  = (dispatches ?? [])[0] ?? null;

      const qtyMap = {};
      for (const item of todayDispatch?.items ?? []) {
        qtyMap[item.productId] = String(item.quantity);
      }

      const allBrandIds = [...new Set(items.map(p => p.brandId))];
      setCollapsedBrands(Object.fromEntries(allBrandIds.map(id => [id, true])));
      const allCatKeys = [...new Set(items.map(categoryKey))];
      setCollapsedCats(Object.fromEntries(allCatKeys.map(k => [k, true])));

      return { products: items, dispatch: todayDispatch, qty: qtyMap, dayFinalized: !!dayStatus?.isDayFinalized };
    },
  });
  const { products, dispatch, qty, dayFinalized } = data;

  // Drop-in replacements for the old useState setters — each updates just
  // its own slot of the combined data object.
  const setQty = (updater) => {
    setData(prev => ({ ...prev, qty: typeof updater === 'function' ? updater(prev.qty) : updater }));
  };

  return { loading, setData, products, dispatch, qty, dayFinalized, setQty };
}
