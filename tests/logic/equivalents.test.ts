import { suggestAlternatives } from '../../src/logic/equivalents';
import { BUNDLED } from '../../src/logic/exerciseDb';
import { fromKg } from '../../src/model/units';
import type { Equipment } from '../../src/model/types';
import { s, wo, NOW, DAY } from '../fixtures';

const ALL: Equipment[] = ['barbell', 'dumbbell', 'kettlebell', 'machine', 'smith', 'cable', 'body only', 'bands', 'other'];
const ex = (id: string) => BUNDLED.find((e) => e.id === id)!;
const BENCH = ex('Barbell_Bench_Press_-_Medium_Grip');
const DB = 'Dumbbell_Bench_Press';
const base = { from: BENCH, all: BUNDLED, gymEquipment: ALL, unit: 'kg' as const, now: NOW, limit: 100 };

const find = (r: ReturnType<typeof suggestAlternatives>, id: string) => r.find((x) => x.exercise.id === id)!;

test('table estimate: barbell bench 100x5 -> dumbbell bench 34 kg x 5', () => {
  const r = suggestAlternatives({ ...base, history: [wo('w', 3, [[BENCH.id, [s(100, 5)]]])] });
  const d = find(r, DB);
  expect(d.basis).toBe('estimate');
  expect(d.weightKg).toBe(34);
  expect(d.reps).toBe(5);
  expect(r.some((x) => x.exercise.id === BENCH.id)).toBe(false);
});

test('own logs win once both are logged', () => {
  const h = [wo('w', 3, [[BENCH.id, [s(100, 5)]]]), wo('w2', 2, [[DB, [s(36, 5)]]])];
  const d = find(suggestAlternatives({ ...base, history: h }), DB);
  expect(d.basis).toBe('logs');
  expect(d.weightKg).toBe(36);
});

test('equipment filter', () => {
  const r = suggestAlternatives({ ...base, gymEquipment: ['dumbbell'], history: [] });
  expect(r.length).toBeGreaterThan(0);
  expect(r.every((x) => x.exercise.equipment === 'dumbbell')).toBe(true);
});

test('family: incline dumbbell press is offered for barbell bench', () => {
  const r = suggestAlternatives({ ...base, history: [wo('w', 3, [[BENCH.id, [s(100, 5)]]])] });
  expect(find(r, 'Incline_Dumbbell_Press').weightKg).toBeGreaterThan(0);
});

test('no source data gives alternatives without weights', () => {
  const r = suggestAlternatives({ ...base, history: [] });
  expect(r.length).toBeGreaterThan(0);
  expect(r.every((x) => x.weightKg === null && x.basis === 'none')).toBe(true);
});

test('never suggests zero', () => {
  const d = find(suggestAlternatives({ ...base, history: [wo('w', 3, [[BENCH.id, [s(2, 1)]]])] }), DB);
  expect(d.weightKg).toBe(2);
});

test('lb rounding', () => {
  const d = find(suggestAlternatives({ ...base, unit: 'lb', history: [wo('w', 3, [[BENCH.id, [s(100, 5)]]])] }), DB);
  expect(fromKg(d.weightKg!, 'lb')).toBeCloseTo(75, 5);
});

test('machines are flagged', () => {
  const r = suggestAlternatives({ ...base, history: [wo('w', 3, [[BENCH.id, [s(100, 5)]]])] });
  expect(find(r, 'Machine_Bench_Press').variesByMachine).toBe(true);
  expect(find(r, DB).variesByMachine).toBe(false);
});

test('old data is used but dated', () => {
  const d = find(suggestAlternatives({ ...base, history: [wo('w', 200, [[BENCH.id, [s(100, 5)]]])] }), DB);
  expect(d.weightKg).toBe(34);
  expect(d.basedOnDate).toBe(NOW - 200 * DAY);
});

test('falls back to another lift in the family when the source was never logged', () => {
  const smith = ex('Smith_Machine_Bench_Press');
  const r = suggestAlternatives({ ...base, from: smith, history: [wo('w', 3, [[BENCH.id, [s(100, 5)]]])] });
  expect(find(r, DB).weightKg).toBe(34);
});

test('same movement group is ranked before the rest of the family', () => {
  const r = suggestAlternatives({ ...base, history: [] });
  const firstIncline = r.findIndex((x) => x.exercise.id.includes('Incline'));
  const lastFlat = r.map((x) => x.exercise.id).lastIndexOf(DB);
  expect(lastFlat).toBeLessThan(firstIncline);
});
