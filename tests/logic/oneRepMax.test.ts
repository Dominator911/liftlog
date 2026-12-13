import { e1rm, weightForReps } from '../../src/logic/oneRepMax';

test('Epley e1rm', () => {
  expect(e1rm(100, 5)).toBeCloseTo(116.67, 2);
  expect(e1rm(100, 1)).toBe(100);
  expect(e1rm(null, 5)).toBe(0);
  expect(e1rm(0, 5)).toBe(0);
  expect(e1rm(100, 0)).toBe(0);
  expect(e1rm(100, null)).toBe(0);
});
test('weightForReps inverts Epley', () => {
  expect(weightForReps(116.6667, 5)).toBeCloseTo(100, 2);
  expect(weightForReps(100, 1)).toBe(100);
});
