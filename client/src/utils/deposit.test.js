import { describe, it, expect } from 'vitest';
import { depositActiveOn } from './deposit';

describe('depositActiveOn', () => {
  it('follows the switch when there is no history', () => {
    expect(depositActiveOn({ depositEnabled: true }, '2020-01-01')).toBe(true);
    expect(depositActiveOn({ depositEnabled: false }, '2020-01-01')).toBe(false);
  });

  it('keeps days inside an on period even after the switch is off', () => {
    const row = { depositEnabled: false, depositPeriods: [{ from: null, to: '2026-12-10' }] };
    expect(depositActiveOn(row, '2026-12-09')).toBe(true);
    expect(depositActiveOn(row, '2026-12-10')).toBe(false);
  });
});
