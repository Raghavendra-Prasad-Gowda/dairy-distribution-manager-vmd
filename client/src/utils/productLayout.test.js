import { describe, it, expect } from 'vitest';
import { compareByLayout, sortCategoryGroups } from './productLayout';

describe('compareByLayout', () => {
  const row = (productName, categoryDisplayOrder, displayOrder) => ({ productName, categoryDisplayOrder, displayOrder });

  it('orders by category, then product, then name', () => {
    const rows = [row('Curd', 2, 1), row('Milk B', 1, 2), row('Milk C', 1, 1), row('Milk A', 1, 1)];
    expect(rows.sort(compareByLayout).map((r) => r.productName)).toEqual(['Milk A', 'Milk C', 'Milk B', 'Curd']);
  });

  it('puts rows without an order last', () => {
    const rows = [row('Loose', undefined, undefined), row('Filed', 1, null), row('First', 1, 1)];
    expect(rows.sort(compareByLayout).map((r) => r.productName)).toEqual(['First', 'Filed', 'Loose']);
  });
});

describe('sortCategoryGroups', () => {
  it('follows the category display order, with unlisted names last and A–Z', () => {
    const grouped = { Zed: 1, Curd: 2, Milk: 3, Other: 4 };
    const categories = [{ name: 'Milk', displayOrder: 1 }, { name: 'Curd', displayOrder: 2 }];
    expect(sortCategoryGroups(grouped, categories).map(([name]) => name)).toEqual(['Milk', 'Curd', 'Other', 'Zed']);
  });
});
