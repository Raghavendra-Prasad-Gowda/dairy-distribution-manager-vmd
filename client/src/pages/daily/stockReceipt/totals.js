import { depositActiveOn, depositRateOn } from '../../../utils/deposit';

const quantityOn = (routeQty, productId, routeId) => parseFloat(routeQty[productId]?.[routeId]) || 0;

/** Units, amount and containers for one quantity per product. */
function sumLines(products, quantityOf) {
  let units = 0;
  let amount = 0;
  let crates = 0;
  let crateType;
  for (const p of products) {
    const qty = quantityOf(p.id);
    units += qty;
    amount += qty * Number(p.costPrice);
    if (!p.containerType || !qty) continue;
    crateType ??= p.containerType;
    if (p.unitsPerContainer) crates += qty / p.unitsPerContainer;
  }
  return { units, amount, crates, crateType };
}

/** The table footer: the selected route only. */
export function routeTotals(products, quantityOf) {
  const { units, amount, crates } = sumLines(products, quantityOf);
  const crated = products.find((p) => p.containerType && p.unitsPerContainer && quantityOf(p.id) > 0);
  const crateLabel = crated
    ? `${crated.containerType.charAt(0).toUpperCase()}${crated.containerType.slice(1)}s`
    : 'Crates';
  return { units, amount, crates, crateLabel };
}

/** One line per route, for the route strip. */
export function summariseRoutes(routes, products, routeQty) {
  return routes.map((r) => ({
    routeId: r.id,
    routeNumber: r.routeNumber,
    ...sumLines(products, (productId) => quantityOn(routeQty, productId, r.id)),
  }));
}

/** The deposit on what is typed in, across all routes. Mirrors the server's balance calculation. */
export function liveDeposit({ brand, date, categories, products, quantityOf }) {
  const rate = depositRateOn(brand, date);
  if (!depositActiveOn(brand, date) || !rate) return 0;
  const enabled = new Set(categories.filter((c) => depositActiveOn(c, date)).map((c) => c.name));
  const byCrate = brand.depositCalcMethod === 'crate';

  const qualifies = (p) =>
    depositActiveOn(p, date) &&
    (p.unitType === 'ml' || p.unitType === 'gram') &&
    p.containerType === 'crate' &&
    p.unitSize &&
    enabled.has(p.category ?? '');

  return products.filter(qualifies).reduce((sum, p) => {
    const qty = quantityOf(p.id);
    // By crate, only whole crates carry a deposit.
    const units =
      byCrate && p.unitsPerContainer > 0
        ? Math.floor(qty / p.unitsPerContainer) * p.unitsPerContainer
        : qty;
    return sum + Math.round(units * (Number(p.unitSize) / 1000) * rate * 100) / 100;
  }, 0);
}
