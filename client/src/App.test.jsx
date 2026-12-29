import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Outlet } from 'react-router-dom';
import App from './App';

let role = 'admin';
vi.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => ({ user: { role } }),
}));
vi.mock('./components/Layout', () => ({ default: () => <Outlet /> }));
vi.mock('./components/ColdStartScreen', () => ({ default: () => null }));
vi.mock('./pages/Dashboard', () => ({ default: () => <h1>Dashboard page</h1> }));
vi.mock('./pages/payments/SalespersonCollections', () => ({ default: () => <h1>Collections page</h1> }));
vi.mock('./pages/reports/DairyReports', () => ({ default: () => <h1>Dairy Reports page</h1> }));
vi.mock('./pages/reports/DairyStatement', () => ({ default: () => <h1>Dairy Statement page</h1> }));
vi.mock('./pages/reports/StockSummary', () => ({ default: () => <h1>Stock Summary page</h1> }));
vi.mock('./pages/reports/DepositReport', () => ({ default: () => <h1>Deposit page</h1> }));

const REPORTS = [
  ['/dairy/reports', 'Dairy Reports page'],
  ['/reports/dairy', 'Dairy Statement page'],
  ['/reports/stock', 'Stock Summary page'],
  ['/reports/deposit', 'Deposit page'],
];

describe('Dairy report routes', () => {
  it.each(REPORTS)('%s renders its page for an admin', async (path, heading) => {
    role = 'admin';
    window.history.pushState({}, '', path);
    render(<App />);
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
  });

});

describe('Accountant has no Dairy module', () => {
  it.each(['/', '/dairy/stock/nandini', '/dairy/payments', ...REPORTS.map(([path]) => path)])(
    '%s sends an accountant to Collections', async (path) => {
      role = 'accountant';
      window.history.pushState({}, '', path);
      render(<App />);
      expect(await screen.findByRole('heading', { name: 'Collections page' })).toBeInTheDocument();
    });
});
