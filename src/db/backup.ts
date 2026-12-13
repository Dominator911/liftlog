import { getAll, getSettings, rawDb, LIST_STORES } from './db';
import { DEFAULT_SETTINGS, type Settings } from '../model/types';

interface Backup {
  app: 'liftlog';
  version: 1;
  exportedAt: number;
  customExercises: unknown[];
  routines: unknown[];
  workouts: unknown[];
  settings: Settings;
}

export async function exportBackup(): Promise<string> {
  const b: Backup = {
    app: 'liftlog', version: 1, exportedAt: Date.now(),
    customExercises: await getAll('customExercises'),
    routines: await getAll('routines'),
    workouts: await getAll('workouts'),
    settings: await getSettings(),
  };
  return JSON.stringify(b);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function validate(x: unknown): Backup {
  if (!x || typeof x !== 'object' || (x as Backup).app !== 'liftlog') throw new Error('Not a LiftLog backup file.');
  const b = x as Backup;
  if (b.version !== 1) throw new Error('Unsupported backup version.');
  for (const k of LIST_STORES) {
    if (!Array.isArray(b[k])) throw new Error(`Backup is damaged: "${k}" is missing.`);
    if (!b[k].every((r) => r && typeof r === 'object' && typeof (r as { id?: unknown }).id === 'string')) {
      throw new Error(`Backup is damaged: bad entry in "${k}".`);
    }
  }
  const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
  const numOrNull = (v: unknown) => v === null || num(v);
  const okSet = (st: any) => st && numOrNull(st.weightKg) && numOrNull(st.reps) && typeof st.done === 'boolean';
  const okWorkout = (w: any) => typeof w.name === 'string' && num(w.startedAt) && numOrNull(w.finishedAt)
    && Array.isArray(w.exercises)
    && w.exercises.every((x: any) => x && typeof x.exerciseId === 'string' && Array.isArray(x.sets) && x.sets.every(okSet));
  const okRoutine = (r: any) => typeof r.name === 'string' && Array.isArray(r.exercises)
    && r.exercises.every((x: any) => x && typeof x.exerciseId === 'string' && num(x.sets));
  const okExercise = (e: any) => typeof e.name === 'string' && typeof e.equipment === 'string'
    && Array.isArray(e.primaryMuscles) && Array.isArray(e.instructions);
  const st: any = b.settings;
  const okSettings = st && (st.unit === 'kg' || st.unit === 'lb') && Array.isArray(st.gymEquipment)
    && st.restSec && typeof st.restSec === 'object' && !Array.isArray(st.restSec);
  if (!b.workouts.every(okWorkout)) throw new Error('Backup is damaged: a workout is malformed.');
  if (!b.routines.every(okRoutine)) throw new Error('Backup is damaged: a routine is malformed.');
  if (!b.customExercises.every(okExercise)) throw new Error('Backup is damaged: a custom exercise is malformed.');
  if (!okSettings) throw new Error('Backup is damaged: settings are malformed.');
  return b;
}

/** Replace all data with the backup. Validates before touching anything. */
export async function restoreBackup(json: string): Promise<void> {
  let parsed: unknown;
  try { parsed = JSON.parse(json); } catch { throw new Error('Not a LiftLog backup file.'); }
  const b = validate(parsed);
  const tx = rawDb().transaction([...LIST_STORES, 'settings'], 'readwrite');
  for (const k of LIST_STORES) {
    const store = tx.objectStore(k);
    await store.clear();
    for (const row of b[k]) await store.put(row);
  }
  await tx.objectStore('settings').put({ ...DEFAULT_SETTINGS, ...b.settings }, 'main');
  await tx.done;
}
