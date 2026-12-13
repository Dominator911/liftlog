import { previousSets, exerciseSeries, detectPRs, bestRecentE1rm, usualReps } from '../../src/logic/stats';
import { s, wo, NOW, DAY } from '../fixtures';

const BENCH = 'Barbell_Bench_Press_-_Medium_Grip';
const history = [
  wo('w1', 20, [[BENCH, [s(80, 5), s(80, 5)]]]),
  wo('w2', 10, [[BENCH, [s(90, 5), s(95, 3, false)]]]),
  wo('w3', 2, [[BENCH, [s(100, 5), s(100, 4)]]]),
  wo('open', 1, [[BENCH, [s(200, 1)]]], false),
];

test('previousSets: last finished workout, done sets only', () => {
  expect(previousSets(history, BENCH)).toEqual([s(100, 5), s(100, 4)]);
  expect(previousSets(history, 'nope')).toEqual([]);
});

test('exerciseSeries: one point per finished workout, oldest first', () => {
  const pts = exerciseSeries(history, BENCH);
  expect(pts.map((p) => p.heaviestKg)).toEqual([80, 90, 100]);
  expect(pts[1].volumeKg).toBe(450);
  expect(pts[2].e1rm).toBeCloseTo(116.67, 2);
});

test('detectPRs: beating all-time best is a PR, a tie is not', () => {
  const cur = wo('cur', 0, [[BENCH, [s(100, 5), s(102.5, 5), s(100, 6)]]], false);
  const prs = detectPRs(history, cur);
  expect(prs.find((p) => p.setIndex === 0)).toBeUndefined();
  expect(prs.find((p) => p.setIndex === 1)!.kinds).toEqual(['e1rm', 'weight']);
  expect(prs.find((p) => p.setIndex === 2)!.kinds).toEqual(['e1rm']);
});

test('detectPRs: first time doing an exercise gives no PR', () => {
  expect(detectPRs(history, wo('cur', 0, [['New', [s(50, 5)]]], false))).toEqual([]);
});

test('ignores zero-weight sets for 1RM and never throws', () => {
  const h = [wo('bw', 1, [['Pullups', [s(null, 10), s(0, 8)]]])];
  expect(exerciseSeries(h, 'Pullups')[0].e1rm).toBe(0);
  expect(bestRecentE1rm(h, 'Pullups', NOW)).toBeNull();
});

test('bestRecentE1rm within window, usualReps from latest set', () => {
  expect(bestRecentE1rm(history, BENCH, NOW)!.e1rm).toBeCloseTo(116.67, 2);
  expect(bestRecentE1rm(history, BENCH, NOW + 100 * DAY)).toBeNull();
  expect(bestRecentE1rm(history, BENCH, NOW + 100 * DAY, Infinity)!.e1rm).toBeCloseTo(116.67, 2);
  expect(usualReps(history, BENCH)).toBe(4);
  expect(usualReps(history, 'nope')).toBeNull();
});
