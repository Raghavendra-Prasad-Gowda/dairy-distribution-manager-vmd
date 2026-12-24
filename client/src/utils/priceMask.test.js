import { describe, it, expect, afterEach } from 'vitest';
import { maskPrice } from './priceMask';
import { formatRate } from './billDisplay';

const signIn = (role) => localStorage.setItem('user', JSON.stringify({ role }));

describe('maskPrice', () => {
  afterEach(() => localStorage.clear());

  it('hides unit prices and bill rates from the accountant', () => {
    signIn('accountant');
    expect(maskPrice('₹26')).toBe('****');
    expect(formatRate({ rate: 52, unit: 'ltr' })).toBe('****');
  });

  it.each(['admin', 'superadmin', 'dispatcher', 'salesman'])('shows prices to %s', (role) => {
    signIn(role);
    expect(maskPrice('₹26')).toBe('₹26');
  });

  it('shows the text when there is no readable session', () => {
    expect(maskPrice('₹26')).toBe('₹26');
    localStorage.setItem('user', '{bad');
    expect(maskPrice('₹26')).toBe('₹26');
  });
});
