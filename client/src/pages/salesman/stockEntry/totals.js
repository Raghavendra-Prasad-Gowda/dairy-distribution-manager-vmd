const quantityOf = (qty, p) => parseFloat(qty[p.productId]) || 0;
const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);
export const categoryKey = (p) => `${p.brandId}:${p.category || 'General'}`;

const byOrderThenName = (orderKey, nameKey) => (a, b) =>
  a[orderKey] - b[orderKey] || a[nameKey].localeCompare(b[nameKey]);

/** A brand's categories, in layout order. */
export const categoriesOf = (brand) =>
  Object.values(brand.categories).sort(byOrderThenName('categoryDisplayOrder', 'name'));

/** Brand → category → product, narrowed by the search text. */
export function buildHierarchy(products, search) {
  const q = search.trim().toLowerCase();
  const matches = (p) =>
    p.productName.toLowerCase().includes(q) ||
    (p.category ?? '').toLowerCase().includes(q) ||
    p.brandName.toLowerCase().includes(q);

  const brands = {};
  for (const p of q ? products.filter(matches) : products) {
    const brand = (brands[p.brandId] ??= {
      brandId: p.brandId,
      brandName: p.brandName,
      brandDisplayOrder: p.brandDisplayOrder ?? 0,
      categories: {},
    });
    const name = p.category || 'General';
    const category = (brand.categories[name] ??= {
      name,
      categoryDisplayOrder: p.categoryDisplayOrder ?? 999,
      products: [],
    });
    category.products.push(p);
  }
  for (const brand of Object.values(brands)) {
    for (const category of Object.values(brand.categories)) {
      category.products.sort(byOrderThenName('displayOrder', 'productName'));
    }
  }
  return Object.values(brands).sort(byOrderThenName('brandDisplayOrder', 'brandName'));
}

/** Units, value, containers, litres and kilograms for the quantities typed against these products. */
export function totalsFor(products, qty) {
  const total = { units: 0, value: 0, crates: 0, crateLabel: null, litres: 0, kg: 0 };
  for (const p of products) {
    const q = quantityOf(qty, p);
    total.units += q;
    total.value += q * (p.sellingPrice ?? 0);
    if (!(q > 0)) continue;
    if (p.containerType && p.unitsPerContainer) {
      total.crates += q / p.unitsPerContainer;
      total.crateLabel ??= capitalise(p.containerType);
    }
    if (p.unitType === 'ml' && p.unitSize) total.litres += (q * p.unitSize) / 1000;
    if (p.unitType === 'gram' && p.unitSize) total.kg += (q * p.unitSize) / 1000;
  }
  return total;
}

export const filledProducts = (products, qty) => products.filter((p) => quantityOf(qty, p) > 0);

/** The lines to send to the API. */
export const dispatchItems = (products, qty) =>
  filledProducts(products, qty).map((p) => ({
    productId: p.productId,
    quantity: quantityOf(qty, p),
    unitPrice: p.sellingPrice ?? 0,
  }));
