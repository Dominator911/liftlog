import { IDBFactory } from 'fake-indexeddb';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/preact';
import { App } from '../../src/ui/App';
import { closeDb, openDb, put } from '../../src/db/db';
import type { Workout } from '../../src/model/types';

export async function freshDb(seed: Workout[] = []) {
  cleanup();
  closeDb();
  globalThis.indexedDB = new IDBFactory();
  await openDb();
  for (const w of seed) await put('workouts', w);
  closeDb();
}

export async function mount() {
  const r = render(<App />);
  await screen.findByRole('navigation');
  return r;
}

export { render, screen, fireEvent, waitFor, cleanup };
