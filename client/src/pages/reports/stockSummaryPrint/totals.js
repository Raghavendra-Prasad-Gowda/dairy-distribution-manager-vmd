import { fmtCrates } from '../stockSummary/format';

// Product details come from the first receipt that has them.
const PRODUCT_DETAILS = { upc: 'unitsPerContainer', containerType: 'containerType', unitSize: 'unitSize', unitSizeGrams: 'unitSizeGrams', costPrice: 'costPrice' };

function addReceipt(prod, receipt) {
  prod.qty   += receipt.quantity;
  prod.value += receipt.amount;
  for (const [key, source] of Object.entries(PRODUCT_DETAILS)) {
    if (!prod[key] && receipt[source]) prod[key] = receipt[source];
  }
  if (receipt.displayOrder != null) prod.displayOrder = receipt.displayOrder;
}

/** Brand → category → product totals for the printed sheet, in layout order. */
export function buildPrintSummary(data) {
  if (!data?.rows) return [];
  const brandMap = new Map();

  const ensureProd = (brandName, brandDisplayOrder, catName, catDisplayOrder, productName) => {
    if (!brandMap.has(brandName)) brandMap.set(brandName, { brandDisplayOrder, categories: new Map() });
    const bm = brandMap.get(brandName);
    if (!bm.categories.has(catName)) bm.categories.set(catName, { categoryDisplayOrder: catDisplayOrder, products: new Map() });
    const cm = bm.categories.get(catName);
    if (!cm.products.has(productName)) cm.products.set(productName, { qty: 0, value: 0, upc: null, containerType: null, unitSize: null, unitSizeGrams: null, costPrice: null, displayOrder: 0 });
    return cm.products.get(productName);
  };

  for (const row of data.rows) {
    for (const r of row.receipts) {
      const prod = ensureProd(r.brandName, r.brandDisplayOrder ?? 0, r.category ?? 'General', r.categoryDisplayOrder ?? 999, r.productName);
      addReceipt(prod, r);
    }
  }

  return Array.from(brandMap.entries())
    .sort(([, a], [, b]) => a.brandDisplayOrder - b.brandDisplayOrder)
    .map(([brandName, bdata]) => {
      const categories = Array.from(bdata.categories.entries())
        .sort(([, a], [, b]) => a.categoryDisplayOrder - b.categoryDisplayOrder)
        .map(([catName, cdata]) => ({
          name: catName,
          products: Array.from(cdata.products.entries())
            .sort(([, a], [, b]) => a.displayOrder - b.displayOrder)
            .map(([productName, pd]) => {
              const isCrate = pd.containerType === 'crate';
              return {
                productName,
                upc:        pd.upc,
                unitSize:   pd.unitSize,
                unitPrice:  pd.costPrice ?? 0,
                totalQty:   pd.qty,
                totalValue: pd.value,
                totalCrates: isCrate ? fmtCrates(pd.qty, pd.upc) : null,
                crates: isCrate && pd.upc ? pd.qty / pd.upc : 0,
                totalLiters: isCrate && pd.unitSize ? (pd.qty * pd.unitSize) / 1000 : null,
                totalKgs:    isCrate && pd.unitSizeGrams ? (pd.qty * pd.unitSizeGrams) / 1000 : null,
              };
            }),
        }));

      const totalQty    = categories.reduce((s, c) => s + c.products.reduce((ss, p) => ss + p.totalQty,   0), 0);
      const totalValue  = categories.reduce((s, c) => s + c.products.reduce((ss, p) => ss + p.totalValue, 0), 0);
      const totalCrates = categories.reduce((s, c) => s + c.products.reduce((ss, p) => ss + p.crates, 0), 0);
      const allProducts = categories.flatMap(c => c.products);
      const totalLiters = allProducts.some(p => p.totalLiters != null)
        ? allProducts.reduce((s, p) => s + (p.totalLiters ?? 0), 0)
        : null;
      const totalKgs = allProducts.some(p => p.totalKgs != null)
        ? allProducts.reduce((s, p) => s + (p.totalKgs ?? 0), 0)
        : null;
      const productCount = categories.reduce((s, c) => s + c.products.length, 0);
      return { brandName, categories, totalQty, totalValue, totalCrates, totalLiters, totalKgs, productCount };
    });
}

export function grandTotals(productSummary) {
  return {
    grandTotalCrates: productSummary.reduce((s, b) => s + b.totalCrates, 0),
    grandTotalKgs: productSummary.some(b => b.totalKgs != null)
      ? productSummary.reduce((s, b) => s + (b.totalKgs ?? 0), 0)
      : null,
  };
}
