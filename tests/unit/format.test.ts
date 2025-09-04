import { test, expect } from 'vitest';
import { lbToOz, isZip, normalizeState } from '@/domain/format';

test('lbToOz', () => {
  expect(lbToOz(1.5)).toBe(24);
  expect(lbToOz(1)).toBe(16);
  expect(lbToOz(0)).toBe(0);
  expect(lbToOz(2.5)).toBe(40);
});

test('isZip', () => {
  expect(isZip('94104')).toBe(true);
  expect(isZip('9410')).toBe(false);
  expect(isZip('941041')).toBe(false);
  expect(isZip('abcde')).toBe(false);
  expect(isZip('')).toBe(false);
});

test('normalizeState', () => {
  expect(normalizeState('ca')).toBe('CA');
  expect(normalizeState('CA')).toBe('CA');
  expect(normalizeState(' ca ')).toBe('CA');
  expect(normalizeState('tx')).toBe('TX');
  expect(normalizeState('invalid')).toBe('invalid');
  expect(normalizeState('')).toBe('');
});