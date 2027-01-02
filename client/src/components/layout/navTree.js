import { getBrandColors } from '../../utils/constants';
import { FALLBACK_STOCK_ITEMS, ADMIN_NAV_STATIC, SALESMAN_NAV, DISPATCHER_NAV } from './navItems';

/** Roles with no Dairy module, so no brand menu and no dashboard. */
export const LIMITED_ROLES = ['salesman', 'dispatcher', 'accountant'];

function adminTree(brands) {
  const stockItems = brands.length > 0
    ? brands.map((b, i) => ({
        to:    `/dairy/stock/${b.name.toLowerCase()}`,
        dot:   getBrandColors(b.name, i).dot,
        label: b.name,
      }))
    : FALLBACK_STOCK_ITEMS;

  return ADMIN_NAV_STATIC.map(module => ({
    ...module,
    sections: module.sections.map(section =>
      section.dynamic ? { ...section, items: stockItems } : section
    ),
  }));
}

export function navTreeFor(role, brands) {
  if (role === 'salesman') return SALESMAN_NAV;
  if (role === 'dispatcher') return DISPATCHER_NAV;
  const tree = adminTree(brands);
  return role === 'accountant' ? tree.filter(module => module.moduleLabel !== 'DAIRY') : tree;
}
