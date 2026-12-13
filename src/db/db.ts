import { openDB, type IDBPDatabase } from 'idb';
import { DEFAULT_SETTINGS, type Settings, type Workout } from '../model/types';

export type Store = 'customExercises' | 'routines' | 'workouts' | 'settings' | 'active';
export const LIST_STORES = ['customExercises', 'routines', 'workouts'] as const;

let db: IDBPDatabase | null = null;

export async function openDb(): Promise<void> {
  if (db) return;
  db = await openDB('liftlog', 1, {
    upgrade(d) {
      for (const s of LIST_STORES) d.createObjectStore(s, { keyPath: 'id' });
      d.createObjectStore('settings');
      d.createObjectStore('active');
    },
  });
  try { await navigator.storage?.persist?.(); } catch { /* not supported */ }
}

export function closeDb(): void {
  db?.close();
  db = null;
}

export function rawDb(): IDBPDatabase {
  if (!db) throw new Error('Database not open');
  return db;
}

export async function getAll<T>(store: Store): Promise<T[]> {
  return rawDb().getAll(store) as Promise<T[]>;
}
export async function put<T>(store: Store, value: T): Promise<void> {
  await rawDb().put(store, value);
}
export async function del(store: Store, id: string): Promise<void> {
  await rawDb().delete(store, id);
}

export async function getSettings(): Promise<Settings> {
  const s = (await rawDb().get('settings', 'main')) as Settings | undefined;
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) };
}
export async function saveSettings(s: Settings): Promise<void> {
  await rawDb().put('settings', s, 'main');
}

export async function getActive(): Promise<Workout | null> {
  return ((await rawDb().get('active', 'current')) as Workout | undefined) ?? null;
}
export async function saveActive(w: Workout | null): Promise<void> {
  if (w) await rawDb().put('active', w, 'current');
  else await rawDb().delete('active', 'current');
}
