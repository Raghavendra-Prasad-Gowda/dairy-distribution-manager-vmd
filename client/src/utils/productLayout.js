/** The dairy layout order — category, then product, then name — shared by the screens that list products. */

const LAST = 999;

/**
 * For rows the API gives with `categoryDisplayOrder` and `productName`.
 * @param {{ categoryDisplayOrder?: number | null, displayOrder?: number | null, productName: string }} a
 * @param {{ categoryDisplayOrder?: number | null, displayOrder?: number | null, productName: string }} b
 */
export function compareByLayout(a, b) {
  return (
    (a.categoryDisplayOrder ?? LAST) - (b.categoryDisplayOrder ?? LAST) ||
    (a.displayOrder ?? LAST) - (b.displayOrder ?? LAST) ||
    a.productName.localeCompare(b.productName)
  );
}

/**
 * `[categoryName, items]` pairs in the categories' display order; names not in the list go last, A–Z.
 * @template T
 * @param {Record<string, T>} grouped
 * @param {{ name: string, displayOrder: number }[]} categories
 * @returns {[string, T][]}
 */
export function sortCategoryGroups(grouped, categories) {
  const order = new Map(categories.map((c) => [c.name, c.displayOrder]));
  const of = (/** @type {string} */ name) => order.get(name) ?? 9999;
  return Object.entries(grouped).sort(([a], [b]) => of(a) - of(b) || a.localeCompare(b));
}
