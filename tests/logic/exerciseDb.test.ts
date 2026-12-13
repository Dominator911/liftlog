import { allExercises, searchExercises, BUNDLED } from '../../src/logic/exerciseDb';
import type { Exercise } from '../../src/model/types';

const custom: Exercise = {
  id: 'custom:hammer-chest', name: 'Hammer Strength Chest Press', equipment: 'machine',
  primaryMuscles: ['chest'], secondaryMuscles: [], force: 'push', mechanic: 'compound',
  category: 'strength', instructions: [], custom: true, group: 'horizontal-press',
};

test('bundled dataset is complete and has no images', () => {
  expect(BUNDLED.length).toBeGreaterThanOrEqual(880);
  expect(BUNDLED.some((e) => 'images' in e)).toBe(false);
});

test('smith machine exercises get their own equipment', () => {
  expect(BUNDLED.find((e) => e.name === 'Smith Machine Bench Press')!.equipment).toBe('smith');
});

test('search ranks name-prefix matches first', () => {
  const r = searchExercises(allExercises([]), 'dumbbell bench');
  expect(r[0].name).toBe('Dumbbell Bench Press');
});

test('muscle + equipment filters', () => {
  const r = searchExercises(allExercises([]), '', { muscle: 'chest', equipment: ['cable'] });
  expect(r.length).toBeGreaterThan(0);
  expect(r.every((e) => e.equipment === 'cable' && e.primaryMuscles.includes('chest'))).toBe(true);
});

test('custom exercises are searchable', () => {
  const r = searchExercises(allExercises([custom]), 'hammer chest');
  expect(r[0].id).toBe('custom:hammer-chest');
});

test('empty search lists alphabetically', () => {
  const r = searchExercises(allExercises([]), '');
  const names = r.slice(0, 20).map((e) => e.name);
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
});
