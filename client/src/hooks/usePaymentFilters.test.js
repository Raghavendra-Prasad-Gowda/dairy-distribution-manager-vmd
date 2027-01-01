import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { usePaymentFilters } from './usePaymentFilters';

const payments = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, paymentDate: '2026-08-01', amount: 10 }));

describe('usePaymentFilters', () => {
  it('steps back a page when the last row of the last page goes', () => {
    const { result, rerender } = renderHook(({ rows }) => usePaymentFilters(rows), { initialProps: { rows: payments(16) } });
    act(() => result.current.setPage(2));
    expect(result.current.pagedPayments).toHaveLength(1);

    rerender({ rows: payments(15) });
    expect(result.current.page).toBe(1);
    expect(result.current.pagedPayments).toHaveLength(15);
  });
});
