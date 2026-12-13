import { IDBFactory } from 'fake-indexeddb';
import { reduce } from '../../src/logic/activeWorkout';
import { openDb, closeDb, saveActive, getActive } from '../../src/db/db';
import type { Routine, Workout } from '../../src/model/types';
import { s, NOW } from '../fixtures';

const start = () => reduce(null, { type: 'start', name: 'Push', now: NOW })!;
const routine: Routine = { id: 'r', name: 'Push', exercises: [{ exerciseId: 'A', sets: 3 }, { exerciseId: 'B', sets: 2 }] };

test('start empty and from a routine', () => {
  const w = start();
  expect(w.exercises).toEqual([]);
  expect(w.finishedAt).toBeNull();
  expect(w.startedAt).toBe(NOW);
  const r = reduce(null, { type: 'start', name: 'Push', routine, now: NOW })!;
  expect(r.exercises.map((x) => x.sets.length)).toEqual([3, 2]);
  expect(r.exercises[0].sets[0]).toEqual(s(null, null, false));
});

test('add / update / add set copies previous row / remove', () => {
  let w = reduce(start(), { type: 'addExercise', exerciseId: 'A' })!;
  expect(w.exercises[0].sets.length).toBe(1);
  w = reduce(w, { type: 'updateSet', exIndex: 0, setIndex: 0, patch: { weightKg: 60, reps: 8 } })!;
  w = reduce(w, { type: 'addSet', exIndex: 0 })!;
  expect(w.exercises[0].sets[1]).toEqual(s(60, 8, false));
  w = reduce(w, { type: 'removeSet', exIndex: 0, setIndex: 1 })!;
  expect(w.exercises[0].sets.length).toBe(1);
  w = reduce(w, { type: 'removeExercise', index: 0 })!;
  expect(w.exercises).toEqual([]);
});

test('swap with nothing done replaces in place and prefills', () => {
  let w = reduce(null, { type: 'start', name: 'Push', routine, now: NOW })!;
  w = reduce(w, { type: 'swapExercise', index: 0, exerciseId: 'A2', weightKg: 34, reps: 5 })!;
  expect(w.exercises.map((x) => x.exerciseId)).toEqual(['A2', 'B']);
  expect(w.exercises[0].sets).toEqual([s(34, 5, false), s(34, 5, false), s(34, 5, false)]);
});

test('swap keeps done sets under the old exercise', () => {
  let w = reduce(null, { type: 'start', name: 'Push', routine, now: NOW })!;
  w = reduce(w, { type: 'updateSet', exIndex: 0, setIndex: 0, patch: { weightKg: 100, reps: 5, done: true } })!;
  w = reduce(w, { type: 'swapExercise', index: 0, exerciseId: 'A2', weightKg: null, reps: 5 })!;
  expect(w.exercises.map((x) => x.exerciseId)).toEqual(['A', 'A2', 'B']);
  expect(w.exercises[0].sets).toEqual([s(100, 5)]);
  expect(w.exercises[1].sets).toEqual([s(null, 5, false), s(null, 5, false)]);
});

test('finish drops unfinished sets and empty exercises; discard clears', () => {
  let w = reduce(null, { type: 'start', name: 'Push', routine, now: NOW })!;
  w = reduce(w, { type: 'updateSet', exIndex: 0, setIndex: 0, patch: { weightKg: 100, reps: 5, done: true } })!;
  const f = reduce(w, { type: 'finish', now: NOW + 1000 })!;
  expect(f.finishedAt).toBe(NOW + 1000);
  expect(f.exercises).toEqual([{ exerciseId: 'A', sets: [s(100, 5)] }]);
  expect(reduce(w, { type: 'discard' })).toBeNull();
});

test('restores active workout after reload', async () => {
  closeDb(); globalThis.indexedDB = new IDBFactory(); await openDb();
  let w: Workout = reduce(start(), { type: 'addExercise', exerciseId: 'A' })!;
  w = reduce(w, { type: 'updateSet', exIndex: 0, setIndex: 0, patch: { weightKg: 80, reps: 6, done: true } })!;
  await saveActive(w);
  closeDb(); await openDb();
  expect(await getActive()).toEqual(w);
});
