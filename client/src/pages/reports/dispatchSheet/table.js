const sum = (rows, value) => rows.reduce((total, row) => total + value(row), 0);

/** One salesperson's line for a product: what was dispatched, in units, containers and money. */
function toLine(product, entry) {
  const qty = entry?.qty ?? 0;
  const unitPrice = entry?.unitPrice ?? null;
  return {
    productId: product.productId,
    productName: product.productName,
    qty,
    crates: product.unitsPerContainer > 0 ? qty / product.unitsPerContainer : null,
    unitPrice,
    amount: qty > 0 && unitPrice != null ? qty * unitPrice : 0,
  };
}

/** Brand → product lines for one salesperson, leaving out brands with nothing to show. */
export function buildTable(brands, items, showZeroQty) {
  return brands
    .map((brand) => {
      const products = brand.products
        .map((p) => toLine(p, items[p.productId]))
        .filter((p) => showZeroQty || p.qty > 0);
      return {
        brandId: brand.brandId,
        brandName: brand.brandName,
        products,
        brandQtyTotal: sum(products, (p) => p.qty),
        brandAmountTotal: sum(products, (p) => p.amount),
        brandCratesTotal: sum(products, (p) => (p.crates != null && p.qty > 0 ? p.crates : 0)),
      };
    })
    .filter((b) => b.products.length > 0);
}

export const sumBrands = (table) => ({
  qty: sum(table, (b) => b.brandQtyTotal),
  crates: sum(table, (b) => b.brandCratesTotal),
  amount: sum(table, (b) => b.brandAmountTotal),
});
