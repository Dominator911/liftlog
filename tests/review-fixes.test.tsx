import { IDBFactory } from 'fake-indexeddb';
import { openDb, closeDb, saveActive, getActive, getAll, put } from '../src/db/db';
import { commitFinished } from '../src/db/db';
import { restoreBackup } from '../src/db/backup';
import { freshDb, mount, screen, fireEvent, waitFor } from './ui/helpers';
import { s, wo } from './fixtures';

const BENCH = 'Barbell_Bench_Press_-_Medium_Grip';

test('finish is atomic: a failed history write keeps the active workout', async () => {
  closeDb(); globalThis.indexedDB = new IDBFactory(); await openDb();
  const w = wo('a', 0, [[BENCH, [s(100, 5)]]], false);
  await saveActive(w);
  const bad = { ...w, finishedAt: 1, oops: () => 1 } as unknown as typeof w; // not storable
  await expect(commitFinished(bad)).rejects.toBeTruthy();
  expect(await getActive()).toEqual(w);
  await commitFinished({ ...w, finishedAt: 2 });
  expect(await getActive()).toBeNull();
  expect((await getAll('workouts')).length).toBe(1);
});

test('restore rejects structurally broken entries and keeps data', async () => {
  closeDb(); globalThis.indexedDB = new IDBFactory(); await openDb();
  await put('workouts', wo('keep', 1, [[BENCH, [s(100, 5)]]]));
  const base = { app: 'liftlog', version: 1, customExercises: [], routines: [], settings: { unit: 'kg', gymEquipment: [], restSec: {} } };
  await expect(restoreBackup(JSON.stringify({ ...base, workouts: [{ id: 'a' }] }))).rejects.toThrow(/damaged/i);
  await expect(restoreBackup(JSON.stringify({ ...base, workouts: [], settings: { restSec: null } }))).rejects.toThrow(/damaged/i);
  expect((await getAll('workouts')).length).toBe(1);
});

async function startWithUntickedSet() {
  await freshDb([wo('old', 3, [[BENCH, [s(100, 5)]]])]);
  await mount();
  fireEvent.click(await screen.findByRole('button', { name: /start empty workout/i }));
  fireEvent.click(await screen.findByRole('button', { name: /add exercise/i }));
  fireEvent.input(await screen.findByPlaceholderText(/search exercises/i), { target: { value: 'barbell bench press - medium' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Barbell Bench Press - Medium Grip' }));
  fireEvent.input(screen.getByLabelText('Set 1 weight'), { target: { value: '100' } });
  fireEvent.input(screen.getByLabelText('Set 1 reps'), { target: { value: '5' } });
}

test('finishing with filled but unticked sets asks first; cancel keeps the workout', async () => {
  await startWithUntickedSet();
  let asked = '';
  globalThis.confirm = (m?: string) => { asked = m ?? ''; return false; };
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  await waitFor(() => expect(asked).toMatch(/1 set.*not ticked/i));
  expect((screen.getByLabelText('Set 1 weight') as HTMLInputElement).value).toBe('100');
});

test('confirming marks them done and saves the workout', async () => {
  await startWithUntickedSet();
  globalThis.confirm = () => true;
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  expect(await screen.findByText(/Workout saved/)).toBeTruthy();
});

test('a failing autosave shows a warning', async () => {
  await freshDb();
  await mount();
  closeDb(); // simulate storage becoming unavailable
  fireEvent.click(await screen.findByRole('button', { name: /start empty workout/i }));
  expect((await screen.findByRole('alert')).textContent).toMatch(/not saved/i);
});
