import { createContext, type ComponentChildren } from 'preact';
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Exercise, Routine, Settings, Workout } from '../model/types';
import { DEFAULT_SETTINGS } from '../model/types';
import { allExercises } from '../logic/exerciseDb';
import { reduce, type Action } from '../logic/activeWorkout';
import { openDb, getAll, put, del, getSettings, saveSettings, getActive, saveActive, commitFinished } from '../db/db';

export interface AppData {
  ready: boolean;
  settings: Settings;
  custom: Exercise[];
  all: Exercise[];
  byId: Map<string, Exercise>;
  workouts: Workout[];
  routines: Routine[];
  active: Workout | null;
  saveError: boolean;
  dispatch: (a: Action) => void;
  finishActive: () => Promise<Workout | null>;
  saveRoutine: (r: Routine) => Promise<void>;
  deleteRoutine: (id: string) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  addCustom: (e: Exercise) => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<AppData | null>(null);

export function useApp(): AppData {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}

export function AppProvider({ children }: { children: ComponentChildren }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [custom, setCustom] = useState<Exercise[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [active, setActive] = useState<Workout | null>(null);
  const activeRef = useRef<Workout | null>(null);
  const [saveError, setSaveError] = useState(false);

  const reload = useCallback(async () => {
    await openDb();
    setSettings(await getSettings());
    setCustom(await getAll<Exercise>('customExercises'));
    setWorkouts((await getAll<Workout>('workouts')).sort((a, b) => b.startedAt - a.startedAt));
    setRoutines((await getAll<Routine>('routines')).sort((a, b) => a.name.localeCompare(b.name)));
    const a = await getActive();
    activeRef.current = a;
    setActive(a);
    setReady(true);
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const dispatch = useCallback((a: Action) => {
    const next = reduce(activeRef.current, a);
    activeRef.current = next;
    setActive(next);
    saveActive(next).then(() => setSaveError(false), () => setSaveError(true));
  }, []);

  const finishActive = useCallback(async () => {
    const done = reduce(activeRef.current, { type: 'finish', now: Date.now() });
    if (!done || !done.exercises.length) return null;
    try {
      await commitFinished(done);   // history write + clearing the in-progress workout, all-or-nothing
    } catch {
      setSaveError(true);
      return null;                  // nothing cleared: the workout stays on screen
    }
    activeRef.current = null;
    setActive(null);
    setWorkouts((ws) => [done, ...ws]);
    return done;
  }, []);

  const value = useMemo<AppData>(() => {
    const all = allExercises(custom);
    return {
      ready, settings, custom, all, byId: new Map(all.map((e) => [e.id, e])),
      workouts, routines, active, saveError, dispatch, finishActive, reload,
      saveRoutine: async (r) => {
        await put('routines', r);
        setRoutines((rs) => [...rs.filter((x) => x.id !== r.id), r].sort((a, b) => a.name.localeCompare(b.name)));
      },
      deleteRoutine: async (id) => { await del('routines', id); setRoutines((rs) => rs.filter((r) => r.id !== id)); },
      deleteWorkout: async (id) => { await del('workouts', id); setWorkouts((ws) => ws.filter((w) => w.id !== id)); },
      addCustom: async (e) => { await put('customExercises', e); setCustom((c) => [...c, e]); },
      updateSettings: async (patch) => {
        const next = { ...settings, ...patch };
        setSettings(next);
        await saveSettings(next);
      },
    };
  }, [ready, settings, custom, workouts, routines, active, saveError, dispatch, finishActive, reload]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
