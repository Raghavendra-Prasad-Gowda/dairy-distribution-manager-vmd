import { fmtCrates, fmtLiters, fmtKgs } from './format';

const byOrderThenName = (key) => ([nameA, a], [nameB, b]) => a[key] - b[key] || nameA.localeCompare(nameB);

const FIRST_SEEN = ['containerType', 'unitSize', 'unitSizeGrams', 'costPrice'];

function addReceipt(brandMap, r) {
  const ensureProd = (brandName, brandDisplayOrder, catName, catDisplayOrder, productName) => {
    if (!brandMap.has(brandName)) {
      brandMap.set(brandName, { brandDisplayOrder, categories: new Map() });
    }
    const bm = brandMap.get(brandName);
    if (!bm.categories.has(catName)) {
      bm.categories.set(catName, { categoryDisplayOrder: catDisplayOrder, products: new Map() });
    }
    const cm = bm.categories.get(catName);
    if (!cm.products.has(productName)) {
      cm.products.set(productName, { routes: new Map(), upc: null, containerType: null, unitSize: null, unitSizeGrams: null, costPrice: null, displayOrder: 0 });
    }
    return cm.products.get(productName);
  };

  const prod = ensureProd(r.brandName, r.brandDisplayOrder ?? 0, r.category ?? 'General', r.categoryDisplayOrder ?? 999, r.productName);
  if (!prod.upc && r.unitsPerContainer) prod.upc = r.unitsPerContainer;
  FIRST_SEEN.forEach((key) => { if (!prod[key] && r[key]) prod[key] = r[key]; });
  if (r.displayOrder != null) prod.displayOrder = r.displayOrder;

  const rk = r.routeNumber ?? '';
  if (!prod.routes.has(rk)) prod.routes.set(rk, { routeNumber: r.routeNumber ?? null, qty: 0, value: 0 });
  const rt = prod.routes.get(rk);
  rt.qty += r.quantity;
  rt.value += r.amount;
}

function summariseProduct([productName, pd]) {
  const isCrate  = pd.containerType === 'crate';
  const routes = Array.from(pd.routes.values())
    .sort((a, b) => (a.routeNumber ?? '').localeCompare(b.routeNumber ?? ''))
    .map(rt => ({
      routeNumber: rt.routeNumber,
      qty:    rt.qty,
      value:  rt.value,
      crates: isCrate ? fmtCrates(rt.qty, pd.upc) : null,
      liters: isCrate ? fmtLiters(rt.qty, pd.unitSize) : null,
      kgs:    isCrate ? fmtKgs(rt.qty, pd.unitSizeGrams) : null,
    }));

  const totalQty   = routes.reduce((s, r) => s + r.qty,   0);
  const totalValue = routes.reduce((s, r) => s + r.value,  0);
  return {
    productName,
    routes,
    upc:           pd.upc,
    containerType: pd.containerType,
    unitSize:      pd.unitSize,
    unitSizeGrams: pd.unitSizeGrams,
    unitPrice:     pd.costPrice ?? 0,
    totalQty,
    totalValue,
    totalCrates:   isCrate ? fmtCrates(totalQty, pd.upc) : null,
    totalLiters:   isCrate && pd.unitSize ? (totalQty * pd.unitSize) / 1000 : null,
    totalKgs:      isCrate && pd.unitSizeGrams ? (totalQty * pd.unitSizeGrams) / 1000 : null,
  };
}

function summariseCategory([catName, cdata]) {
  const products = Array.from(cdata.products.entries())
    .sort(byOrderThenName('displayOrder'))
    .map(summariseProduct);

  const catQty    = products.reduce((s, p) => s + p.totalQty, 0);
          const catValue  = products.reduce((s, p) => s + p.totalValue, 0);
          const catCrates = products.filter(p => p.containerType === 'crate').reduce((s, p) => s + (p.upc ? p.totalQty / p.upc : 0), 0);
          const hasCrates = products.some(p => p.containerType === 'crate');
          const catLiters = products.some(p => p.totalLiters != null)
            ? products.reduce((s, p) => s + (p.totalLiters ?? 0), 0)
            : null;
          const catKgs = products.some(p => p.totalKgs != null)
            ? products.reduce((s, p) => s + (p.totalKgs ?? 0), 0)
            : null;
          const hasKgs = products.some(p => p.totalKgs != null);
  return { name: catName, products, catQty, catValue, catCrates, hasCrates, catLiters, catKgs, hasKgs };
}

function summariseBrand([brandName, bdata]) {
  const categories = Array.from(bdata.categories.entries())
    .sort(byOrderThenName('categoryDisplayOrder'))
    .map(summariseCategory);

  const totalQty    = categories.reduce((s, c) => s + c.catQty, 0);
      const totalValue  = categories.reduce((s, c) => s + c.catValue, 0);
      const totalCrates = categories.reduce((s, c) => s + c.catCrates, 0);
      const hasCrates   = categories.some(c => c.hasCrates);
      const totalLiters = categories.some(c => c.catLiters != null)
        ? categories.reduce((s, c) => s + (c.catLiters ?? 0), 0)
        : null;
      const totalKgs = categories.some(c => c.catKgs != null)
        ? categories.reduce((s, c) => s + (c.catKgs ?? 0), 0)
        : null;
      const hasKgs = categories.some(c => c.hasKgs);
  return { brandName, categories, totalQty, totalValue, totalCrates, hasCrates, totalLiters, totalKgs, hasKgs };
}

/** Brand → category → product (with its routes), in the order the layout settings give. */
export function buildProductSummary(data) {
  if (!data?.rows) return [];
  const brandMap = new Map();
  for (const row of data.rows) {
    for (const r of row.receipts) addReceipt(brandMap, r);
  }
  return Array.from(brandMap.entries()).sort(byOrderThenName('brandDisplayOrder')).map(summariseBrand);
}

export function grandTotals(productSummary) {
  const grandTotalCrates = productSummary.reduce((s, b) => s + b.totalCrates, 0);
  const grandHasCrates   = productSummary.some(b => b.hasCrates);
  const grandTotalLiters = productSummary.some(b => b.totalLiters != null)
    ? productSummary.reduce((s, b) => s + (b.totalLiters ?? 0), 0)
    : null;
  const grandTotalKgs = productSummary.some(b => b.totalKgs != null)
    ? productSummary.reduce((s, b) => s + (b.totalKgs ?? 0), 0)
    : null;
  const grandHasKgs = productSummary.some(b => b.hasKgs);
  return { grandTotalCrates, grandHasCrates, grandTotalLiters, grandTotalKgs, grandHasKgs };
}
