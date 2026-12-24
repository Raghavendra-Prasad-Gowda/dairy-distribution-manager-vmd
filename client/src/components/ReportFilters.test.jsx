import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DateRange, SelectFilter, BalanceBanner } from './ReportFilters';

describe('ReportFilters', () => {
  it('reports each end of the date range and the selected option', () => {
    const onFrom = vi.fn(), onTo = vi.fn(), onSelect = vi.fn();
    render(
      <>
        <DateRange from="2026-12-01" to="2026-12-23" onFrom={onFrom} onTo={onTo} />
        <SelectFilter label="Route" value="" onChange={onSelect}>
          <option value="">All Routes</option>
          <option value="1">R1</option>
        </SelectFilter>
      </>,
    );
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-02' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-20' } });
    fireEvent.change(screen.getByLabelText('Route'), { target: { value: '1' } });
    expect(onFrom).toHaveBeenCalledWith('2026-12-02');
    expect(onTo).toHaveBeenCalledWith('2026-12-20');
    expect(onSelect).toHaveBeenCalledWith('1');
  });

  it.each([[700, 'You owe'], [-200, 'Credit'], [0, 'Settled']])('names the state of a balance of %d', (amount, text) => {
    render(<BalanceBanner label="Balance" amount={amount} owingText="You owe" />);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByText('Balance:').parentElement).toHaveTextContent(/^Balance: -?₹/);
  });
});
