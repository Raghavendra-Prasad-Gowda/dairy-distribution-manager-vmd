/**
 * StockSummary tests.
 *
 * This report has no brand tabs of its own — standalone mode aggregates
 * receipts across all brands (each gets its own header row in the table);
 * shell mode scopes to one brand via `shellActiveBrandId`. Covers standalone
 * vs shell mode, the brand → category → product aggregation (crates/liters/
 * kgs derived from unit size + container type), the category sub-header
 * (only shown when a brand has more than one category), single- vs
 * multi-route products (badge vs. expandable "N routes" row), Expand/
 * Collapse All, the route filter's refetch, the toolbar totals, the Print
 * URL, the empty state, and error handling.
 */

import React from 'react';
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import StockSummary from './StockSummary';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({
  default: { get: vi.fn() },
}));

const notify = vi.fn();
vi.mock('../../context/NotificationContext', () => ({
  useNotification: () => ({ notify }),
}));

vi.mock('../../utils/dateUtils', async () => {
  const actual = await vi.importActual('../../utils/dateUtils');
  return { ...actual, getIndiaDate: () => '2026-08-09', getFirstDayOfMonth: () => '2026-08-01' };
});

const ROUTES = [{ id: 100, routeNumber: 'R1' }, { id: 200, routeNumber: 'R2' }];

function receipt(overrides) {
  return {
    brandName: 'Nandini', brandDisplayOrder: 0,
    category: 'Milk', categoryDisplayOrder: 0,
    productName: 'Toned Milk',
    unitsPerContainer: 20, containerType: 'crate', unitSize: 500, unitSizeGrams: null,
    costPrice: 20, displayOrder: 0,
    routeNumber: 'R1', quantity: 40, amount: 800,
    ...overrides,
  };
}

function summaryData({ receipts = [receipt()], grandTotalReceived = 800, grandTotalDispatched = 300 } = {}) {
  return { rows: [{ receipts }], grandTotalReceived, grandTotalDispatched };
}

function mockApi({ routes = ROUTES, data = summaryData() } = {}) {
  vi.mocked(api.get).mockImplementation((url) => {
    if (url.includes('/routes'))                 return Promise.resolve({ data: { data: routes } });
    if (url.includes('/reports/stock-summary'))   return Promise.resolve({ data: { data } });
    return Promise.resolve({ data: { data: [] } });
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  mockApi();
  vi.spyOn(window, 'open').mockImplementation(() => {});
});

describe('StockSummary — standalone vs shell mode', () => {
  it('shows the page header when standalone', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('Stock Summary')).toBeInTheDocument();
  });

  it('hides the header and scopes the fetch to the shell brand', async () => {
    render(<StockSummary shellActiveBrandId={7} />);
    await screen.findByText('Toned Milk');
    expect(screen.queryByText('Stock Summary')).toBeNull();
    expect(api.get).toHaveBeenCalledWith(expect.stringContaining('brandId=7'));
  });
});

describe('StockSummary — empty and error states', () => {
  it('shows "No data for this period" when there are no receipts', async () => {
    mockApi({ data: summaryData({ receipts: [] }) });
    render(<StockSummary />);
    expect(await screen.findByText('No data for this period')).toBeInTheDocument();
  });

  it('shows the server error message on a failed fetch', async () => {
    vi.mocked(api.get).mockImplementation((url) => {
      if (url.includes('/routes')) return Promise.resolve({ data: { data: [] } });
      return Promise.reject({ response: { data: { error: 'Invalid date range' } } });
    });
    render(<StockSummary />);
    expect(await screen.findByText('Invalid date range')).toBeInTheDocument();
  });
});

describe('StockSummary — toolbar totals', () => {
  it('shows received, dispatched, and net figures', async () => {
    // Values deliberately distinct from the fixture receipt's own totalValue (800)
    // to avoid colliding with the product row's own figure in the table below.
    mockApi({ data: summaryData({ grandTotalReceived: 1234, grandTotalDispatched: 345 }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('₹1,234.00')).toBeInTheDocument();
    expect(screen.getByText('₹345.00')).toBeInTheDocument();
    expect(screen.getByText('₹889.00')).toBeInTheDocument(); // net
  });
});

describe('StockSummary — aggregation', () => {
  it('shows a brand header naming the product count', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('Nandini')).toBeInTheDocument();
    expect(screen.getByText('1 product')).toBeInTheDocument();
  });

  // Same per-brand color identity as Dairy Settings' Brands list and the
  // Dispatch Stock Summary report — not a uniform slate.
  it("colors the brand header with that brand's own color", async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('Nandini').closest('tr')).toHaveClass('bg-nandini-700');
  });

  it('shows crates/liters and unit price for a crate product with a single route', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const row = screen.getByText('Toned Milk').closest('tr');
    expect(within(row).getByText('R1')).toBeInTheDocument(); // single-route badge
    expect(within(row).getByText('2')).toBeInTheDocument();  // crates: 40 / 20
    expect(within(row).getByText('40')).toBeInTheDocument(); // quantity
    expect(within(row).getByText('20')).toBeInTheDocument(); // liters: 40*500/1000
    expect(within(row).getByText('₹20')).toBeInTheDocument();
    expect(within(row).getByText('₹800.00')).toBeInTheDocument();
  });

  it('shows a category sub-header only when the brand has more than one category', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ productName: 'Toned Milk', category: 'Milk', categoryDisplayOrder: 0 }),
        receipt({ productName: 'Curd 200g', category: 'Curd', categoryDisplayOrder: 1, containerType: null, unitSize: null, unitSizeGrams: 200, costPrice: 10, quantity: 5, amount: 50, routeNumber: 'R1' }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('Milk')).toBeInTheDocument();
    expect(screen.getByText('Curd')).toBeInTheDocument();
  });

  it('collapses a multi-route product to "N routes" and expands it to per-route sub-rows', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ routeNumber: 'R1', quantity: 20, amount: 400 }),
        receipt({ routeNumber: 'R2', quantity: 20, amount: 400 }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');

    // "R1"/"R2" also appear as <option>s in the route filter select, so scope
    // to the route badge <span> the expanded sub-rows render them into.
    const routeBadge = (text) => screen.getAllByText(text).find(el => el.tagName === 'SPAN');
    expect(screen.getByText('2 routes')).toBeInTheDocument();
    expect(routeBadge('R2')).toBeUndefined();

    fireEvent.click(screen.getByText('Toned Milk').closest('tr'));
    expect(routeBadge('R1')).toBeInTheDocument();
    expect(routeBadge('R2')).toBeInTheDocument();

    fireEvent.click(screen.getByText('2 routes').closest('tr'));
    expect(routeBadge('R2')).toBeUndefined();
  });

  it('Expand All / Collapse All toggles every multi-route product', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ routeNumber: 'R1', quantity: 20, amount: 400 }),
        receipt({ routeNumber: 'R2', quantity: 20, amount: 400 }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('2 routes');
    const routeBadge = (text) => screen.getAllByText(text).find(el => el.tagName === 'SPAN');

    fireEvent.click(screen.getByText('Expand All'));
    expect(routeBadge('R1')).toBeInTheDocument();
    expect(routeBadge('R2')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Collapse All'));
    expect(screen.getByText('2 routes')).toBeInTheDocument();
  });
});

describe('StockSummary — crate display precision', () => {
  it('shows the same 2-decimal crate figure at the product, brand, and grand-total levels', async () => {
    // 35 units / 24 per crate = 1.4583... -> must render as "1.46" everywhere,
    // not "1.5" (old 1-decimal rounding).
    mockApi({ data: summaryData({
      receipts: [receipt({ unitsPerContainer: 24, quantity: 35, amount: 700 })],
      grandTotalReceived: 700,
    }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');

    const row = screen.getByText('Toned Milk').closest('tr');
    expect(within(row).getByText('1.46')).toBeInTheDocument(); // product-row crates

    expect(screen.queryByText('1.5')).not.toBeInTheDocument();
    // Single product, so brand and grand totals share the same 1.46 figure.
    expect(screen.getAllByText('1.46').length).toBeGreaterThanOrEqual(3);
  });
});

describe('StockSummary — route filter', () => {
  it('refetches with the routeId param when a route is selected', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    fireEvent.change(screen.getByDisplayValue('All Routes'), { target: { value: '100' } });
    await waitFor(() => expect(api.get).toHaveBeenCalledWith(expect.stringContaining('routeId=100')));
  });
});

describe('StockSummary — print', () => {
  it('opens the print URL with the current filters', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    fireEvent.click(screen.getByText('Print'));
    expect(window.open).toHaveBeenCalledWith(
      expect.stringContaining('/print/stock-summary?from=2026-08-01&to=2026-08-09'),
      '_blank'
    );
  });
});

describe('StockSummary — pinned Product column', () => {
  // Route and the numeric columns scroll horizontally; the Product column
  // stays pinned so a row never loses its label. Every first cell needs
  // `sticky left-0` AND an opaque background of its own, otherwise the
  // scrolled columns show through it.
  const firstCell = (row) => row.querySelector('th, td');

  it('pins the Product header cell with its own opaque background', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('Product')).toHaveClass('sticky', 'left-0', 'bg-emerald-700');
  });

  it('pins the brand header cell and leaves the Route column its own cell', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const row = screen.getByText('Nandini').closest('tr');
    // A pinned cell spanning Product AND Route would cover Total Crates once
    // scrolled, so the old colSpan={2} cell is split in two.
    expect(firstCell(row)).toHaveClass('sticky', 'left-0', 'bg-nandini-700');
    expect(firstCell(row)).not.toHaveAttribute('colspan');
    expect(row.querySelectorAll('td')).toHaveLength(8);
  });

  it('pins the category label and keeps the rest of the row spanned', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ productName: 'Toned Milk', category: 'Milk', categoryDisplayOrder: 0 }),
        receipt({ productName: 'Curd 200g', category: 'Curd', categoryDisplayOrder: 1, containerType: null, unitSize: null, unitSizeGrams: 200, costPrice: 10, quantity: 5, amount: 50 }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const row = screen.getByText('Milk').closest('tr');
    expect(firstCell(row)).toHaveClass('sticky', 'left-0', 'bg-slate-100');
    const cells = row.querySelectorAll('td');
    expect(cells).toHaveLength(2);
    expect(cells[1]).toHaveAttribute('colspan', '7');
  });

  it('pins the product name cell with a fully opaque stripe background', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ productName: 'Even Row' }),
        receipt({ productName: 'Odd Row', displayOrder: 1, quantity: 5, amount: 100 }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('Even Row');
    // bg-slate-50, not the row's translucent bg-slate-50/60 — a see-through
    // pinned cell would show the scrolled columns underneath it.
    expect(firstCell(screen.getByText('Even Row').closest('tr'))).toHaveClass('sticky', 'left-0', 'bg-white');
    expect(firstCell(screen.getByText('Odd Row').closest('tr'))).toHaveClass('sticky', 'left-0', 'bg-slate-50');
  });

  it('keeps the row hover reaching the pinned cell on an expandable product', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ routeNumber: 'R1', quantity: 20, amount: 400 }),
        receipt({ routeNumber: 'R2', quantity: 20, amount: 400 }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const row = screen.getByText('Toned Milk').closest('tr');
    // The pinned cell paints its own background, so the row's hover tint can
    // only reach it via group-hover.
    expect(row).toHaveClass('group');
    expect(firstCell(row)).toHaveClass('group-hover:bg-emerald-50');
  });

  it('pins the product name on an expanded route sub-row', async () => {
    mockApi({ data: summaryData({
      receipts: [
        receipt({ routeNumber: 'R1', quantity: 20, amount: 400 }),
        receipt({ routeNumber: 'R2', quantity: 20, amount: 400 }),
      ],
    }) });
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    fireEvent.click(screen.getByText('Toned Milk').closest('tr'));
    const subRowName = screen.getAllByText('Toned Milk').find(el => el.tagName === 'TD');
    expect(subRowName).toHaveClass('sticky', 'left-0', 'bg-emerald-50');
  });

  it('pins the Grand Total cell with its own opaque background', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const row = screen.getByText('Grand Total').closest('tr');
    expect(firstCell(row)).toHaveClass('sticky', 'left-0', 'bg-slate-800');
    expect(row.querySelectorAll('td')).toHaveLength(8);
  });
});

describe('StockSummary — sticky brand row', () => {
  // The brand row pins under the column header while its products scroll
  // past. Sticky lives on the cells rather than the <tr> (Safari ignores
  // position:sticky on a table row), and a stuck cell leaves the row's
  // background behind — so every cell repeats the brand color itself.
  it('pins every cell of the brand row under the header', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const cells = [...screen.getByText('Nandini').closest('tr').querySelectorAll('td')];
    expect(cells).toHaveLength(8);
    cells.forEach((cell) => {
      expect(cell).toHaveClass('sticky', 'top-10', 'bg-nandini-700');
    });
  });

  it('keeps the pinned Product cell above its scrolling siblings', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    const cells = [...screen.getByText('Nandini').closest('tr').querySelectorAll('td')];
    expect(cells[0]).toHaveClass('left-0', 'z-[6]');
    cells.slice(1).forEach((cell) => expect(cell).toHaveClass('z-[5]'));
  });

  it('locks the header row height the brand row offset is measured against', async () => {
    render(<StockSummary />);
    await screen.findByText('Toned Milk');
    expect(screen.getByText('Product').closest('tr')).toHaveClass('h-10');
  });
});

describe('StockSummary — brand switch in Dairy Reports', () => {
  it('drops the previous brand\'s route instead of filtering the new brand by it', async () => {
    const { rerender } = render(<StockSummary shellActiveBrandId={1} />);
    await screen.findByText('Toned Milk');
    fireEvent.change(screen.getByDisplayValue('All Routes'), { target: { value: '100' } });
    await waitFor(() => expect(api.get).toHaveBeenCalledWith(expect.stringContaining('brandId=1&routeId=100')));

    rerender(<StockSummary shellActiveBrandId={2} />);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith(expect.stringContaining('brandId=2')));
    expect(api.get).not.toHaveBeenCalledWith(expect.stringContaining('brandId=2&routeId=100'));
  });
});
