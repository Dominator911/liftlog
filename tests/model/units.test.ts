import { toKg, fromKg, formatWeight } from '../../src/model/units';

test('conversions', () => {
  expect(toKg(225, 'lb')).toBeCloseTo(102.06, 2);
  expect(fromKg(100, 'lb')).toBeCloseTo(220.46, 2);
  expect(toKg(50, 'kg')).toBe(50);
});
test('formatWeight', () => {
  expect(formatWeight(102.5, 'kg')).toBe('102.5 kg');
  expect(formatWeight(100, 'kg')).toBe('100 kg');
  expect(formatWeight(100, 'lb')).toBe('220.46 lb');
});
