// NumberInput's parsing, formatting and stepping (code inputs plan C12)
import { describe, expect, it } from 'vitest';
import { formatNumber, parseNumber, stepNumber } from '../src/lib/field/number.js';

describe('parseNumber', () => {
  it('accepts a comma or a dot, spaces and a minus sign', () => {
    expect(parseNumber('12,5')).toBe(12.5);
    expect(parseNumber('12.5')).toBe(12.5);
    expect(parseNumber('1 200')).toBe(1200);
    expect(parseNumber('1 200,25')).toBe(1200.25);
    expect(parseNumber('−3')).toBe(-3);
    expect(parseNumber('-0,5')).toBe(-0.5);
    expect(parseNumber(',5')).toBe(0.5);
    expect(parseNumber('5,')).toBe(5);
  });
  it('empty is null; anything else is NaN', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('  ')).toBeNull();
    expect(parseNumber('-')).toBeNull();
    expect(parseNumber('abc')).toBeNaN();
    expect(parseNumber('1,2,3')).toBeNaN();
    expect(parseNumber('1e3')).toBeNaN();
  });
});

describe('formatNumber', () => {
  it('uses the locale’s decimal separator, without grouping', () => {
    expect(formatNumber(1200.5, 'fi-FI')).toBe('1200,5');
    expect(formatNumber(1200.5, 'en-GB')).toBe('1200.5');
    expect(formatNumber(-3, 'fi-FI')).toBe('−3');
    expect(formatNumber(null, 'fi-FI')).toBe('');
  });
  it('round-trips through parseNumber', () => {
    for (const n of [0, 12.5, -0.25, 1234567.125]) {
      expect(parseNumber(formatNumber(n, 'fi-FI'))).toBe(n);
    }
  });
});

describe('stepNumber', () => {
  it('steps by the step, rounded to its decimals', () => {
    expect(stepNumber(1, 1)).toBe(2);
    expect(stepNumber(0.1, 1, { step: 0.2 })).toBe(0.3);
    expect(stepNumber(2.5, -1, { step: 0.5 })).toBe(2);
  });
  it('stays within min and max', () => {
    expect(stepNumber(10, 1, { max: 10 })).toBe(10);
    expect(stepNumber(0, -1, { min: 0 })).toBe(0);
  });
  it('from empty: starts at min, else 0', () => {
    expect(stepNumber(null, 1)).toBe(0);
    expect(stepNumber(null, 1, { min: 5 })).toBe(5);
  });
});
