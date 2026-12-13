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
  await tx.objectStore('settings').put({ ...DEFAULT_SETTINGS, ...(b.settings ?? {}) }, 'main');
  await tx.done;
}
