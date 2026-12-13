import { IDBFactory } from 'fake-indexeddb';
import { openDb, getAll, put, del, getSettings, saveSettings, getActive, saveActive, closeDb } from '../../src/db/db';
import { exportBackup, restoreBackup } from '../../src/db/backup';
import { DEFAULT_SETTINGS, type Routine, type Workout } from '../../src/model/types';
import { s, wo } from '../fixtures';

beforeEach(async () => {
  closeDb();
  globalThis.indexedDB = new IDBFactory();
  await openDb();
});

test('default settings on first open', async () => {
  expect(await getSettings()).toEqual(DEFAULT_SETTINGS);
  await saveSettings({ ...DEFAULT_SETTINGS, unit: 'lb' });
  closeDb(); await openDb();
  expect((await getSettings()).unit).toBe('lb');
});

test('put / getAll / del round-trip', async () => {
  const r: Routine = { id: 'r1', name: 'Push', exercises: [{ exerciseId: 'x', sets: 3 }] };
  await put('routines', r);
  expect(await getAll('routines')).toEqual([r]);
  await del('routines', 'r1');
  expect(await getAll('routines')).toEqual([]);
});

test('active workout persists across reopen', async () => {
  const w = wo('a', 0, [['x', [s(50, 5, false)]]], false);
  await saveActive(w);
  closeDb(); await openDb();
  expect(await getActive()).toEqual(w);
  await saveActive(null);
  expect(await getActive()).toBeNull();
});

test('export -> wipe -> restore round-trips', async () => {
  const w: Workout = wo('w1', 1, [['x', [s(100, 5)]]]);
  await put('workouts', w);
  await put('routines', { id: 'r', name: 'R', exercises: [] });
  const json = await exportBackup();
  await del('workouts', 'w1');
  await restoreBackup(json);
  expect(await getAll('workouts')).toEqual([w]);
  expect((await getAll('routines')).length).toBe(1);
});

test('rejects invalid backup without clearing data', async () => {
  await put('workouts', wo('keep', 1, [['x', [s(100, 5)]]]));
  await expect(restoreBackup('not json')).rejects.toThrow();
  await expect(restoreBackup(JSON.stringify({ app: 'other' }))).rejects.toThrow(/not a LiftLog backup/i);
  await expect(restoreBackup(JSON.stringify({ app: 'liftlog', version: 1, workouts: 'x' }))).rejects.toThrow();
  expect((await getAll('workouts')).length).toBe(1);
});
