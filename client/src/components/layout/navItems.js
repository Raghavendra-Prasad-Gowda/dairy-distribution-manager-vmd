import { LayoutDashboard, CreditCard, Store, Package, LayoutGrid, FileText, Warehouse, Wallet, Users, IndianRupee, TrendingUp, ShoppingCart, ScrollText, Lock } from 'lucide-react';

// ─── Admin nav tree ────────────────────────────────────────────────────────────
export 
const DASHBOARD_ITEM = { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true };

export const FALLBACK_STOCK_ITEMS = [
  { to: '/dairy/stock/nandini',   dot: 'bg-amber-400',  label: 'Nandini' },
  { to: '/dairy/stock/jersey',    dot: 'bg-sky-400',    label: 'Jersey' },
  { to: '/dairy/stock/gowardhan', dot: 'bg-violet-400', label: 'Gowardhan' },
];

export const ADMIN_NAV_STATIC = [
  {
    moduleLabel: 'DAIRY',
    sections: [
      {
        label: 'STOCK RECEIPT',
        dynamic: true,
      },
      {
        label: 'ACCOUNTS PAYABLE',
        items: [
          { to: '/dairy/payments', icon: CreditCard, label: 'Payments' },
        ],
      },
      {
        label: 'SETUP',
        items: [
          { to: '/dairy/setup/brands',   icon: Store,       label: 'Brands',   superAdminOnly: true },
          { to: '/dairy/setup/products', icon: Package,     label: 'Products', fullAdminOnly: true },
          { to: '/dairy/setup',          icon: LayoutGrid,  label: 'Settings', end: true, fullAdminOnly: true },
        ],
      },
      {
        label: 'REPORTS',
        items: [
          { to: '/dairy/reports', icon: FileText, label: 'Dairy Reports', fullAdminOnly: true },
        ],
      },
    ],
  },
  {
    moduleLabel: 'SALESMAN',
    sections: [
      {
        label: 'MANAGEMENT',
        items: [
          { to: '/reports/stock-balance',   icon: Warehouse,   label: 'Stock Balance' },
          { to: '/salesman/dispatch-sheet',  icon: LayoutGrid,  label: 'Dispatch Sheet' },
          { to: '/salesman/day-balance',     icon: Wallet,      label: 'Day Balance' },
          { to: '/salesman/payments',        icon: CreditCard,  label: 'Collections' },
        ],
      },
      {
        label: 'SETUP',
        items: [
          { to: '/salesman/setup/users',    icon: Users,        label: 'Users', fullAdminOnly: true },
          { to: '/salesman/setup/prices',   icon: IndianRupee,  label: 'Pricing', fullAdminOnly: true },
        ],
      },
      {
        label: 'REPORTS',
        items: [
          { to: '/reports/salespeople', icon: FileText, label: 'Statements' },
          { to: '/salesman/profit-loss', icon: TrendingUp, label: 'Profit & Loss', fullAdminOnly: true },
        ],
      },
    ],
  },
];

// ─── Salesman nav ──────────────────────────────────────────────────────────────
export 
const SALESMAN_NAV = [
  {
    moduleLabel: 'MY ACCOUNT',
    sections: [
      {
        label: 'STOCK',
        items: [
          { to: '/', icon: ShoppingCart, label: 'Stock Entry' },
        ],
      },
      {
        label: 'PAYMENTS',
        items: [
          { to: '/salesman/balance',      icon: Wallet,     label: 'My Balance' },
          { to: '/salesman/my-statement', icon: ScrollText, label: 'My Statement' },
        ],
      },
      {
        label: 'SECURITY',
        items: [
          { to: '/salesman/change-password', icon: Lock, label: 'Change Password' },
        ],
      },
    ],
  },
];

// ─── Dispatcher nav ────────────────────────────────────────────────────────────
// Dispatcher gets exactly two report pages plus their own password screen —
// nothing else in the app is visible to this role.
export 
const DISPATCHER_NAV = [
  {
    moduleLabel: 'REPORTS',
    sections: [
      {
        label: 'DISPATCH',
        items: [
          { to: '/salesman/dispatch-sheet', icon: LayoutGrid, label: 'Dispatch Sheet' },
          { to: '/reports/stock-balance',   icon: Warehouse,  label: 'Stock Balance' },
        ],
      },
      {
        label: 'SECURITY',
        items: [
          { to: '/dispatcher/change-password', icon: Lock, label: 'Change Password' },
        ],
      },
    ],
  },
];
