import { describe, it, expect } from 'vitest';
import { formatQty, formatContainers, formatRate } from './format';

describe('formatQty', () => {
  it('prints whole numbers plain and others to 2 decimals', () => {
    expect(formatQty(3)).toBe('3');
    expect(formatQty(2.5)).toBe('2.50');
  });
});

describe('formatContainers', () => {
  it('adds an "s" for anything but exactly one', () => {
    expect(formatContainers(1, 'Crate')).toBe('1 Crate');
    expect(formatContainers(2.5, 'Box')).toBe('2.50 Boxs');
    expect(formatContainers(0, 'Crate')).toBe('0 Crates');
  });
});

describe('formatRate', () => {
  it('keeps at least 2 and at most 4 decimals, grouped the Indian way', () => {
    expect(formatRate(12)).toBe('₹12.00');
    expect(formatRate('123456.78912')).toBe('₹1,23,456.7891');
  });
});
